/*
 * lambda-core.js: the untyped λ-calculus as a small engine, without any page elements.
 *
 *   in a page:  <script src="widgets/lambda-core.js"></script>  gives  window.LambdaCore
 *   in Node:    const Core = require('./lambda-core.js')
 *
 * A term is a plain object. Terms are never changed after they are made, so they may share parts.
 *
 *   { t: 'var', name: 'x' }              the variable x
 *   { t: 'app', fn: M, arg: N }          the application M N
 *   { t: 'lam', name: 'x', body: M }     the abstraction λx. M
 *
 * A path leads from a term to one of its subterms. It is a string that is read from the left:
 * 'f' goes to the function of an application, 'a' to its argument, 'b' to the body of an
 * abstraction, and '' stays at the term itself. The path of a redex (λx. M) N is the path of
 * the application. In (λx. x) ((λy. y) z) the redexes have the paths '' and 'a'.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LambdaCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Terms ---------- */

  const variable = (name) => ({ t: 'var', name });
  const application = (fn, arg) => ({ t: 'app', fn, arg });
  const abstraction = (name, body) => ({ t: 'lam', name, body });

  /* The number of variables, applications and abstractions in a term.
     Counting stops as soon as the result is larger than `limit`. */
  function size(term, limit = Infinity) {
    let count = 0;
    const visit = (node) => {
      count += 1;
      if (count > limit || node.t === 'var') return;
      if (node.t === 'lam') { visit(node.body); return; }
      visit(node.fn);
      if (count <= limit) visit(node.arg);
    };
    visit(term);
    return count;
  }

  /* ---------- Reading ---------- */

  /* An error in the text of a term.
       code      a short name of the problem, such as 'bare-abstraction'
       reason    the explanation, in complete sentences
       position  where the problem is: an index into the text, counted from 0
     The message of the error is the reason together with the position, counted from 1. */
  class LambdaError extends Error {
    constructor(code, reason, source, position, details) {
      super(`${reason} (Character ${position + 1} of ${source}.)`);
      this.name = 'LambdaError';
      this.code = code;
      this.reason = reason;
      this.position = position;
      Object.assign(this, details);
    }
  }

  // A name is a run of letters of any alphabet (but not λ), digits, _ and '
  const TOKEN = /\s+|((?:(?!λ)[\p{L}\p{N}_'])+)|([λ\\().])/uy;

  /* Cuts a text into tokens { type, text, start, end }. The type is 'name', 'λ', '.', '(' or ')'. */
  function tokenize(text, source = `"${text}"`) {
    if (typeof text !== 'string') throw new TypeError('A term must be given as a text.');
    const tokens = [];
    let position = 0;
    while (position < text.length) {
      TOKEN.lastIndex = position;
      const match = TOKEN.exec(text);
      if (!match) {
        const character = String.fromCodePoint(text.codePointAt(position));
        throw new LambdaError('unknown-character', `The character "${character}" cannot be part of a term.`, source, position);
      }
      const [found, name, sign] = match;
      const end = position + found.length;
      if (name) tokens.push({ type: 'name', text: name, start: position, end });
      if (sign) tokens.push({ type: sign === '\\' ? 'λ' : sign, text: sign, start: position, end });
      position = end;
    }
    return tokens;
  }

  /* What both parsers need: the tokens of a text, and where we are in them. */
  function openText(text, source) {
    const tokens = tokenize(text, source);
    let next = 0;
    const reader = {
      tokens,
      done: () => next >= tokens.length,
      is: (type) => next < tokens.length && tokens[next].type === type,
      take: () => tokens[next++],
      index: () => next,
      position: () => (next < tokens.length ? tokens[next].start : text.length),
      found: () => (next < tokens.length ? `"${tokens[next].text}"` : 'the end of the text'),
      fail(code, reason, position = reader.position(), details) {
        throw new LambdaError(code, reason, source, position, details);
      },
    };
    return reader;
  }

  /* Reads a term in the abbreviated form of the lectures:
       - outermost parentheses may be left out;
       - application associates to the left: M N P is (M N) P;
       - the body of an abstraction extends as far to the right as possible;
       - λx y. M is λx. λy. M, and \ may be written for λ;
       - an abstraction stands without parentheses only as the whole term or as the body of another
         abstraction. So x (λy. y) is a term, and x λy. y is an error.
     Names may have several characters, so x x is an application and xx is one variable.

     `definitions` is optional: an object that gives a term, or the text of a term, for a name, for
     example { I: 'λx. x', Ω: 'ω ω', ω: 'λx. x x' }. Such a name is replaced by its term while the
     text is read, except where the name is bound. */
  function parse(text, definitions) {
    return readTerm(text, `"${text}"`, definitionTable(definitions));
  }

  function readTerm(text, source, definitionOf) {
    const reader = openText(text, source);
    const { is, take, fail } = reader;

    // M N P ... or an abstraction, up to a ")" or the end. The result is null if nothing is there.
    function expression(bound) {
      if (is('λ')) return readAbstraction(bound);
      let term = null;
      while (!reader.done() && !is(')')) {
        if (is('λ')) failForBareAbstraction();
        const part = atom(bound);
        term = term ? application(term, part) : part;
      }
      return term;
    }

    function readAbstraction(bound) {
      const start = take().start;
      const names = [];
      while (is('name')) names.push(take().text);
      if (names.length === 0) fail('no-variable', `After λ there must be a variable, but here is ${reader.found()}.`);
      if (!is('.')) fail('no-dot', `After λ${names.join(' ')} there must be a dot, but here is ${reader.found()}.`);
      take();
      const body = expression(new Set([...bound, ...names]));
      if (!body) fail('no-body', `The abstraction λ${names.join(' ')}. has no body.`, start);
      return names.reduceRight((inner, name) => abstraction(name, inner), body);
    }

    function atom(bound) {
      if (is('.')) fail('stray-dot', 'A dot can stand only after λ and its variables.');
      const token = take();
      if (token.type === 'name') return named(token, bound);
      const inner = expression(bound);
      if (!is(')')) fail('unclosed', 'This parenthesis is never closed.', token.start);
      if (!inner) fail('nothing-inside', 'There is no term between these parentheses.', token.start);
      take();
      return inner;
    }

    // A variable, or the term that the definitions give for the name
    function named(token, bound) {
      const term = bound.has(token.text) ? null : definitionOf(token.text);
      if (!term) return variable(token.text);
      const captured = Array.from(freeVars(term)).find((name) => bound.has(name));
      if (captured) {
        fail('captured-definition', `The definition of "${token.text}" has the free variable ${captured}, and λ${captured} would bind it here.`, token.start);
      }
      return term;
    }

    // An abstraction after at least one other part is an argument. It goes up to the next ")" or the end.
    function failForBareAbstraction() {
      let depth = 0;
      let last = reader.index();
      for (let i = last; i < reader.tokens.length; i++) {
        const { type } = reader.tokens[i];
        if (type === ')' && depth === 0) break;
        if (type === '(') depth += 1;
        if (type === ')') depth -= 1;
        last = i;
      }
      const fragment = text.slice(reader.position(), reader.tokens[last].end);
      fail('bare-abstraction', `The abstraction "${fragment}" is an argument here, so it needs parentheses of its own. `
        + 'An abstraction can stand without parentheses only as the whole term or as the body of another abstraction.',
      reader.position(), { fragment });
    }

    const term = expression(new Set());
    if (!reader.done()) fail('unopened', 'This ")" has no matching "(".');
    if (!term) fail('empty', 'There is no term here.', 0);
    return term;
  }

  /* The definitions as a function from a name to its term, or to null for other names. */
  function definitionTable(definitions) {
    const terms = new Map();
    const open = [];                         // the definitions that are being read now
    return function definitionOf(name) {
      if (!definitions || !Object.prototype.hasOwnProperty.call(definitions, name)) return null;
      if (!terms.has(name)) {
        if (open.includes(name)) {
          throw new Error(`The definition of "${name}" refers to itself (${[...open.slice(open.indexOf(name)), name].join(', ')}).`);
        }
        open.push(name);
        const given = definitions[name];
        const isTerm = given !== null && typeof given === 'object' && ['var', 'app', 'lam'].includes(given.t);
        terms.set(name, isTerm ? given : readTerm(given, `the definition of "${name}"`, definitionOf));
        open.pop();
      }
      return terms.get(name);
    };
  }

  /* Reads a term in the official form, where every application and every abstraction has its own
     parentheses and nothing else has: x, (M N), (λx. M). */
  function parseOfficial(text) {
    const reader = openText(text, `"${text}"`);
    const { is, take, fail } = reader;

    function term() {
      if (is('λ')) fail('missing-parentheses', 'An abstraction needs parentheses of its own: (λx. M).');
      if (is('name')) return variable(take().text);
      if (!is('(')) fail('no-term', `There must be a term here, but here is ${reader.found()}.`);
      const start = take().start;
      const inside = is('λ') ? lambda() : pair(start);
      if (!is(')')) {
        if (reader.done()) fail('unclosed', 'This parenthesis is never closed.', start);
        fail('missing-parentheses', 'Every application and every abstraction needs parentheses of its own.');
      }
      take();
      return inside;
    }

    function lambda() {
      take();
      if (!is('name')) fail('no-variable', `After λ there must be a variable, but here is ${reader.found()}.`);
      const { text: name } = take();
      if (!is('.')) fail('no-dot', `After λ${name} there must be a dot, but here is ${reader.found()}.`);
      take();
      return abstraction(name, term());
    }

    function pair(start) {
      const fn = term();
      if (is(')')) fail('extra-parentheses', 'These parentheses hold only one term. They belong around an application or an abstraction.', start);
      return application(fn, term());
    }

    const result = term();
    if (!reader.done()) fail('missing-parentheses', 'Every application and every abstraction needs parentheses of its own.');
    return result;
  }

  /* ---------- Writing ---------- */

  /* The abbreviated form, with as few parentheses as `parse` allows.
     With { merge: true } nested abstractions are written with one λ: λx y. M. */
  function print(term, { merge = false } = {}) {
    if (term.t === 'var') return term.name;
    if (term.t === 'app') {
      const fn = print(term.fn, { merge });
      const arg = print(term.arg, { merge });
      return `${term.fn.t === 'lam' ? `(${fn})` : fn} ${term.arg.t === 'var' ? arg : `(${arg})`}`;
    }
    let names = term.name;
    let body = term.body;
    while (merge && body.t === 'lam') {
      names += ` ${body.name}`;
      body = body.body;
    }
    return `λ${names}. ${print(body, { merge })}`;
  }

  /* The official form, with all parentheses. */
  function printOfficial(term) {
    if (term.t === 'var') return term.name;
    if (term.t === 'app') return `(${printOfficial(term.fn)} ${printOfficial(term.arg)})`;
    return `(λ${term.name}. ${printOfficial(term.body)})`;
  }

  /* ---------- Variables ---------- */

  /* Every place where a variable is written, from left to right: { kind, name, path, binder }.
       kind     'binding' right after a λ, otherwise 'bound' or 'free'
       path     the path of the variable; for a binding occurrence, the path of its abstraction
       binder   the path of the abstraction that binds a bound occurrence, otherwise null */
  function occurrences(term) {
    const found = [];
    const visit = (node, path, scope) => {             // scope: the enclosing abstractions, innermost first
      if (node.t === 'var') {
        let binding = scope;
        while (binding && binding.name !== node.name) binding = binding.outer;
        found.push({ kind: binding ? 'bound' : 'free', name: node.name, path, binder: binding ? binding.path : null });
      } else if (node.t === 'app') {
        visit(node.fn, `${path}f`, scope);
        visit(node.arg, `${path}a`, scope);
      } else {
        found.push({ kind: 'binding', name: node.name, path, binder: null });
        visit(node.body, `${path}b`, { name: node.name, path, outer: scope });
      }
    };
    visit(term, '', null);
    return found;
  }

  /* FV(M) as a set, in the order in which the variables first occur. */
  function freeVars(term) {
    const free = new Set();
    const bound = new Map();                           // how many enclosing abstractions bind a name
    const visit = (node) => {
      if (node.t === 'var') {
        if (!bound.get(node.name)) free.add(node.name);
      } else if (node.t === 'app') {
        visit(node.fn);
        visit(node.arg);
      } else {
        const before = bound.get(node.name) || 0;
        bound.set(node.name, before + 1);
        visit(node.body);
        bound.set(node.name, before);
      }
    };
    visit(term);
    return free;
  }

  /* All names in a term: free, bound and binding. */
  function allNames(term) {
    const names = new Set();
    const visit = (node) => {
      if (node.t === 'app') {
        visit(node.fn);
        visit(node.arg);
      } else {
        names.add(node.name);
        if (node.t === 'lam') visit(node.body);
      }
    };
    visit(term);
    return names;
  }

  const FRESH_NAMES = ['u', 'v', 'w', 't', 's', 'r', 'p', 'q', 'a', 'b', 'c', 'x', 'y', 'z'];

  /* A name that is not in the set `avoid`. */
  function fresh(avoid) {
    const name = FRESH_NAMES.find((candidate) => !avoid.has(candidate));
    if (name) return name;
    let number = 1;
    while (avoid.has(`v${number}`)) number += 1;
    return `v${number}`;
  }

  /* ---------- α-conversion and substitution ---------- */

  /* Are the two terms equal up to the names of their bound variables? */
  function alphaEqual(first, second) {
    const same = (a, b, scope) => {                    // scope: pairs of binders, innermost first
      if (a.t !== b.t) return false;
      if (a.t === 'app') return same(a.fn, b.fn, scope) && same(a.arg, b.arg, scope);
      if (a.t === 'lam') return same(a.body, b.body, { a: a.name, b: b.name, outer: scope });
      for (let pair = scope; pair; pair = pair.outer) {
        if (pair.a === a.name || pair.b === b.name) return pair.a === a.name && pair.b === b.name;
      }
      return a.name === b.name;
    };
    return same(first, second, null);
  }

  /* Prepares λy. P for the substitution [x := N]. The abstraction comes back unchanged, unless λy would
     capture a variable: if y is free in N and x is free in P, its bound variable gets a fresh name. */
  function avoidCapture(lam, x, arg) {
    return renameIfCaptured(lam, x, freeVars(arg));
  }

  function renameIfCaptured(lam, x, freeInArg) {
    if (!freeInArg.has(lam.name) || !freeVars(lam.body).has(x)) return lam;
    const name = fresh(new Set([...allNames(lam.body), ...freeInArg, x]));
    return abstraction(name, subst(lam.body, lam.name, variable(name)));
  }

  /* M[x := N]: `term` with `arg` for every free occurrence of the variable `x`. */
  function subst(term, x, arg) {
    const freeInArg = freeVars(arg);
    const replace = (node) => {
      if (node.t === 'var') return node.name === x ? arg : node;
      if (node.t === 'app') return application(replace(node.fn), replace(node.arg));
      if (node.name === x) return node;                // x is bound here, so it is not free below
      const lam = renameIfCaptured(node, x, freeInArg);
      return abstraction(lam.name, replace(lam.body));
    };
    return replace(term);
  }

  /* ---------- β-reduction ---------- */

  const CHILD = { f: 'fn', a: 'arg', b: 'body' };

  /* The subterm at a path. */
  function subterm(term, path) {
    let node = term;
    for (const letter of path) {
      node = node[CHILD[letter]];
      if (!node) throw new Error(`The term has no subterm at the path "${path}".`);
    }
    return node;
  }

  /* The term with another subterm at a path. */
  function replaceAt(term, path, replacement) {
    if (path === '') return replacement;
    const child = CHILD[path[0]];
    if (!term[child]) throw new Error(`The term has no subterm at the path "${path}".`);
    return { ...term, [child]: replaceAt(term[child], path.slice(1), replacement) };
  }

  const isRedex = (term) => term.t === 'app' && term.fn.t === 'lam';

  /* The paths of all redexes, ordered by the place of their λ from left to right. */
  function redexes(term) {
    const paths = [];
    const visit = (node, path) => {
      if (isRedex(node)) paths.push(path);
      if (node.t === 'lam') visit(node.body, `${path}b`);
      if (node.t === 'app') {
        visit(node.fn, `${path}f`);
        visit(node.arg, `${path}a`);
      }
    };
    visit(term, '');
    return paths;
  }

  /* Is the term in β-normal form, that is, without a redex? */
  const isNormal = (term) => leftmostOutermost(term) === null;

  /* Replaces the redex (λx. M) N at a path by M[x := N]. */
  function contract(term, path) {
    const redex = subterm(term, path);
    if (!isRedex(redex)) throw new Error(`There is no redex at the path "${path}".`);
    return replaceAt(term, path, subst(redex.fn.body, redex.fn.name, redex.arg));
  }

  /* The path of the leftmost redex that lies in no other redex, or null. */
  function leftmostOutermost(term, path = '') {
    if (term.t === 'var') return null;
    if (term.t === 'lam') return leftmostOutermost(term.body, `${path}b`);
    if (isRedex(term)) return path;
    return leftmostOutermost(term.fn, `${path}f`) ?? leftmostOutermost(term.arg, `${path}a`);
  }

  /* The path of the leftmost redex that contains no other redex, or null. So an application is
     contracted only when its function and its argument are in normal form, also under a λ. */
  function leftmostInnermost(term, path = '') {
    if (term.t === 'var') return null;
    if (term.t === 'lam') return leftmostInnermost(term.body, `${path}b`);
    return leftmostInnermost(term.fn, `${path}f`)
      ?? leftmostInnermost(term.arg, `${path}a`)
      ?? (isRedex(term) ? path : null);
  }

  const STRATEGIES = {
    'leftmost-outermost': leftmostOutermost,
    'leftmost-innermost': leftmostInnermost,
  };

  /* Contracts redexes until no redex is left, for at most `maxSteps` steps, and stops before a term
     with more than `maxSize` nodes. The strategy is one of the two names above, or a function that
     gives the path of a redex, or null if there is none.
       { term, steps, normal, trace }
     `normal` says whether the last term is a β-normal form. The trace has one entry for each step:
     { path, redex, term }, the contracted redex, its path, and the whole term after the step. */
  function normalize(term, strategy = 'leftmost-outermost', maxSteps = 1000, maxSize = 5000) {
    const choose = typeof strategy === 'function' ? strategy : STRATEGIES[strategy];
    if (!choose) throw new Error(`There is no strategy "${strategy}".`);
    const trace = [];
    let current = term;
    let path = choose(current);
    while (path !== null && trace.length < maxSteps) {
      const next = contract(current, path);
      if (size(next, maxSize) > maxSize) break;
      trace.push({ path, redex: subterm(current, path), term: next });
      current = next;
      path = choose(current);
    }
    return { term: current, steps: trace.length, normal: path === null, trace };
  }

  /* Is there a reduction path from the term that comes back to a term it has already passed, up to
     α-conversion? The answer is true or false, or null if it cannot be found within the limits: the
     search looks at no more than `maxTerms` reducts and at no reduct with more than `maxSize` nodes. */
  function hasLoop(term, maxTerms = 150, maxSize = 300) {
    const seen = [];                                   // the reducts so far: { term, open }
    const visit = (node) => {
      const known = seen.find((entry) => alphaEqual(entry.term, node));
      if (known) return known.open;                    // open: the path that we are on has passed this term
      if (seen.length >= maxTerms || size(node, maxSize) > maxSize) return null;
      const entry = { term: node, open: true };
      seen.push(entry);
      let answer = false;
      for (const path of redexes(node)) {
        const below = visit(contract(node, path));
        if (below) return true;
        if (below === null) answer = null;
      }
      entry.open = false;
      return answer;
    };
    return visit(term);
  }

  return {
    variable, application, abstraction, size,
    LambdaError, tokenize, parse, parseOfficial, print, printOfficial,
    occurrences, freeVars, allNames, fresh, alphaEqual, avoidCapture, subst,
    subterm, replaceAt, isRedex, redexes, isNormal, contract,
    leftmostOutermost, leftmostInnermost, normalize, hasLoop,
  };
});
