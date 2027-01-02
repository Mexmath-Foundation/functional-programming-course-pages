/*
 * lambda-games.js: the five λ-calculus games of this track. They run on the engine in lambda-core.js.
 *
 * In a page (widgets/load.html brings the scripts and the stylesheet to every page of the track):
 *
 *   <div class="lambda-game" data-game="beta">Text for readers without JavaScript.</div>
 *
 * data-game is one of parentheses, free-variables, substitution, beta, strategies. A page can hold any
 * number of games. The game takes the place of the text inside the element.
 *
 * Every game has puzzles of its own, listed below. A page gives other puzzles as JSON inside the element:
 *
 *   <div class="lambda-game" data-game="beta">
 *     Text for readers without JavaScript.
 *     <script type="application/json">{ "terms": ["(λx. x) y", "(λx. x x) y"] }</script>
 *   </div>
 *
 *   parentheses      { "strip": ["((x y) z)"], "place": ["x y z"] }
 *   free-variables   { "terms": ["λx. x y"] }                      for the tab "λ-calculus"
 *   substitution     { "substitute": [{ "term": "λy. x y", "variable": "x", "argument": "y z" }] }
 *   beta             { "terms": ["(λx. x) y"] }
 *   strategies       { "terms": [{ "label": "Ω", "term": "(λx. x x) (λx. x x)" }] }
 *
 * A list that is left out keeps the puzzles of the game, and an empty list removes its tab. In beta and
 * strategies "definitions" may give names to terms: { "definitions": { "I": "λx. x" }, "terms": ["I y"] }.
 * Terms are written as in the lectures: x x and not xx, and x (λy. y) and not x λy. y. If a term cannot
 * be read, the page shows the reason in place of the game.
 *
 * Nothing is sent anywhere and nothing is stored.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lambda-core.js'));
  else root.LambdaGames = factory(root.LambdaCore);
})(typeof self !== 'undefined' ? self : this, function (Core) {
  'use strict';

  if (!Core) throw new Error('lambda-core.js must be loaded before lambda-games.js.');

  /* ====================================================================== *
   *  Puzzles
   * ====================================================================== */

  /* A line of code is a list of tokens. Inside code`...` the variables are marked by hand with binder,
     free or bound, and the rest is plain text. */
  const plain = (text) => ({ kind: 'text', text });
  const binder = (text) => ({ kind: 'binder', text });
  const free = (text) => ({ kind: 'variable', text, answer: 'free' });
  const bound = (text) => ({ kind: 'variable', text, answer: 'bound' });

  /* The same for a proposed result: fine and bug are the tokens that can be clicked. */
  const fine = (text) => ({ kind: 'token', text, bug: false });
  const bug = (text) => ({ kind: 'token', text, bug: true });

  function code(strings, ...tokens) {
    return strings.flatMap((text, i) => [...(text ? [plain(text)] : []), ...tokens.slice(i, i + 1)]);
  }

  const PUZZLES = {
    parentheses: {
      strip: [
        '(λx. (x y))',
        '((λx. x) y)',
        '((x y) z)',
        '(x (y z))',
        '(λx. (λy. ((x (y z)) w)))',
        '((λx. (x x)) (λy. (y z)))',
        '(λf. (λg. (λx. ((f x) (g x)))))',
        '(((λx. (λy. (x y))) (λz. z)) w)',
        '(λf. ((λx. (f (x x))) (λy. (f (y y)))))',
        '((λx. ((x (λy. (y x))) z)) (λu. (u (v w))))',
      ],
      place: [
        'x y z',
        'λx. x y',
        '(λx. x) y',
        'λx y. y x',
        'λx y. x (y z) w',
        '(λx. x) (y z)',
        'λf g x. f x (g x)',
        '(λx y. x y) (λz. z) w',
        'λf. (λx. f (x x)) (λy. f (y y))',
        '(λx. x (λy. y x) z) (λu. u (v w))',
      ],
    },

    'free-variables': {
      terms: [
        'λx. x y',
        'λx y. y x',
        '(λx. x y) x',
        'λx. x (λy. y z)',
        '(λx. x y)(λy. y z)',
        'λx. x (λx. x y)',
        'λf. (λx. f (x x)) (λy. f (y y))',
        '(λx. x (λy. y x) z) (λu. u (v w))',
      ],
      python: [
        code`lambda ${binder('x')}: ${bound('x')} + ${free('y')}`,
        code`lambda ${binder('x')}: lambda ${binder('y')}: ${bound('x')} * ${bound('y')} + ${free('z')}`,
        code`def scale(${binder('k')}):\n    return lambda ${binder('x')}: ${bound('k')} * ${bound('x')} + ${free('offset')}`,
        code`def add_bias(${binder('f')}):\n    def ${binder('wrapped')}(${binder('x')}):\n        return ${bound('f')}(${bound('x')}) + ${free('bias')}\n    return ${bound('wrapped')}`,
        code`def shadow(${binder('x')}):\n    ${binder('g')} = lambda ${binder('x')}: ${bound('x')} + ${free('y')}\n    return ${bound('x')} + ${bound('g')}(${free('z')})`,
        code`def make_filter(${binder('limit')}):\n    return [${bound('n')} for ${binder('n')} in ${free('data')} if ${bound('n')} > ${bound('limit')}]`,
      ],
      lean: [
        code`fun ${binder('x')} => ${bound('x')} + ${free('n')}`,
        code`fun ${binder('x')} => fun ${binder('y')} => ${bound('x')} * ${bound('y')} + ${free('z')}`,
        code`fun ${binder('x')} => (fun ${binder('x')} => ${bound('x')}) ${bound('x')}`,
        code`def addBias (${binder('f')} : Nat → Nat) : Nat → Nat :=\n  fun ${binder('x')} => ${bound('f')} ${bound('x')} + ${free('bias')}`,
        code`fun ${binder('xs')} => ${bound('xs')}.filter (fun ${binder('n')} => ${bound('n')} > ${free('limit')})`,
        code`match ${free('xs')} with\n| [] => ${free('start')}\n| ${binder('head')} :: ${binder('tail')} => ${bound('head')} + ${free('total')} ${bound('tail')}`,
      ],
    },

    substitution: {
      substitute: [
        { term: 'x y', variable: 'x', argument: 'z' },
        { term: 'λy. x y', variable: 'x', argument: 'z' },
        { term: '(λx. x) x', variable: 'x', argument: 'z' },
        { term: 'λy. x y', variable: 'x', argument: 'y z' },
        { term: 'λy. x (λx. x y)', variable: 'x', argument: 'y' },
        { term: 'λy. λz. x y z', variable: 'x', argument: 'y z' },
        { term: 'λy. y (λx. x)', variable: 'x', argument: 'y' },
        { term: 'λy. (λz. x y) z', variable: 'x', argument: 'z w' },
      ],
      // A proposed result without a bug is valid.
      bugs: [
        {
          term: 'λy. x y', variable: 'x', argument: 'y z',
          proposed: code`${bug('λy')}. (${bug('y')} ${fine('z')}) ${fine('y')}`,
          correct: 'λw. (y z) w',
          explain: 'The binder λy captures the free y from y z. Rename λy to a fresh variable first.',
        },
        {
          term: 'λy. x y', variable: 'x', argument: 'z w',
          proposed: code`${fine('λy')}. (${fine('z')} ${fine('w')}) ${fine('y')}`,
          correct: 'λy. (z w) y',
          explain: 'y is not in FV(z w) = {z, w}, so pushing the substitution under λy causes no capture.',
        },
        {
          term: '(λx. x) x', variable: 'x', argument: 'y',
          proposed: code`(${bug('λx')}. ${bug('y')}) ${fine('y')}`,
          correct: '(λx. x) y',
          explain: 'The inner x is bound by λx, so it must not be replaced by y. Only the outer free x becomes y.',
        },
        {
          term: 'λy. x y', variable: 'x', argument: 'y z',
          proposed: code`${fine('λw')}. (${fine('y')} ${fine('z')}) ${fine('w')}`,
          correct: 'λw. (y z) w',
          explain: 'λy was renamed to λw (w is not in FV(y z) = {y, z}), and the free x was replaced with y z.',
        },
        {
          term: 'λy. λz. x y z', variable: 'x', argument: 'y z',
          proposed: code`${fine('λu')}. ${bug('λz')}. (${fine('y')} ${bug('z')}) ${fine('u')} ${fine('z')}`,
          correct: 'λu. λv. (y z) u v',
          explain: 'λy was renamed to λu, but the inner λz was left alone and captures the free z from y z.',
        },
        {
          term: 'λx. x y', variable: 'x', argument: 'z',
          proposed: code`${bug('λx')}. ${bug('z')} ${fine('y')}`,
          correct: 'λx. x y',
          explain: 'x is bound by λx, so λx. x y has no free occurrence of x and must stay unchanged.',
        },
        {
          term: 'x (λy. x y)', variable: 'x', argument: 'z',
          proposed: code`${fine('z')} (${fine('λy')}. ${bug('x')} ${fine('y')})`,
          correct: 'z (λy. z y)',
          explain: 'The x inside λy. x y is still free (only y is bound by λy), so it should have been replaced by z.',
        },
        {
          term: 'λy. y (λx. x)', variable: 'x', argument: 'y',
          proposed: code`${fine('λy')}. ${fine('y')} (${fine('λx')}. ${fine('x')})`,
          correct: 'λy. y (λx. x)',
          explain: 'There are no free occurrences of x, so λy does not need renaming and the term stays unchanged.',
        },
      ],
    },

    beta: {
      terms: [
        '(λx. x) y',
        'λx. x y',
        '(λx. x y) z',
        '(λx. λy. x) a b',
        'x (λy. (λz. z) y)',
        '(λx. λy. x y) y',
        '(λx. x x) ((λy. y) z)',
        '(λu. λv. u) y ((λx. x x) (λx. x x))',
      ],
    },

    strategies: {
      terms: [
        { label: 'Ω', term: '(λx. x x) (λx. x x)' },
        { label: 'K y Ω', term: '(λu. λv. u) y ((λx. x x) (λx. x x))' },
      ],
    },
  };

  /* ====================================================================== *
   *  The rules of the games, without any page elements
   * ====================================================================== */

  /* ---------- Parentheses ---------- */

  /* { text, term, pairs }: a pair { open, close } holds the places of two matching parentheses. */
  function stripPuzzle(text) {
    const term = Core.parse(text);
    const pairs = [];
    const open = [];
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '(') {
        open.push(pairs.length);
        pairs.push({ open: i, close: null });
      }
      if (text[i] === ')') pairs[open.pop()].close = i;
    }
    return { text, term, pairs };
  }

  /* The text without the pairs whose numbers are in the set `removed`. */
  function withoutPairs(puzzle, removed) {
    const gone = new Set(puzzle.pairs.flatMap((pair, i) => (removed.has(i) ? [pair.open, pair.close] : [])));
    return puzzle.text.split('').map((sign, i) => (gone.has(i) ? ' ' : sign)).join('')
      .replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();
  }

  /* What is left when pairs are removed:
       { verdict: 'bare', fragment, grown }   an abstraction that is an argument has lost its parentheses;
                                              `grown` says whether its body would now take in more than before
       { verdict: 'changed', term }           the text stands for another term now
       { verdict: 'same', spare }             the term is the same, and `spare` more pairs could be removed */
  function judgeStrip(puzzle, removed) {
    const text = withoutPairs(puzzle, removed);
    let term;
    try {
      term = Core.parse(text);
    } catch (error) {
      if (error.code !== 'bare-abstraction') throw error;
      const names = (source) => Core.tokenize(source).filter(({ type }) => type === 'name').length;
      const number = Core.tokenize(text.slice(0, error.position)).filter(({ type }) => type === 'name').length;
      const { path } = Core.occurrences(puzzle.term)[number];
      const before = Core.print(Core.subterm(puzzle.term, path));
      return { verdict: 'bare', fragment: error.fragment, grown: names(error.fragment) > names(before) };
    }
    if (!Core.alphaEqual(term, puzzle.term)) return { verdict: 'changed', term };
    const needed = Core.print(term).split('(').length - 1;
    return { verdict: 'same', spare: puzzle.pairs.length - removed.size - needed };
  }

  /* The numbers of all pairs that are not needed. Whether a pair is needed depends only on its own
     place in the term, so it is enough to try them one after the other. */
  function sparePairs(puzzle) {
    const removed = new Set();
    puzzle.pairs.forEach((_, i) => {
      removed.add(i);
      if (judgeStrip(puzzle, removed).verdict !== 'same') removed.delete(i);
    });
    return removed;
  }

  /* { text, term, signs, answer }: the signs are "λx." and "x". A pair { start, end } of parentheses
     stands around the signs from number `start` to number `end`; the answer has all pairs. */
  function placePuzzle(text) {
    const term = Core.parse(text);
    const signs = [];
    const answer = [];
    const visit = (node) => {
      if (node.t === 'var') {
        signs.push(node.name);
        return;
      }
      const pair = { start: signs.length, end: null };
      answer.push(pair);
      if (node.t === 'lam') {
        signs.push(`λ${node.name}.`);
        visit(node.body);
      } else {
        visit(node.fn);
        visit(node.arg);
      }
      pair.end = signs.length - 1;
    };
    visit(term);
    return { text, term, signs, answer };
  }

  function withPairs(puzzle, pairs) {
    return puzzle.signs.map((sign, i) => '('.repeat(pairs.filter((pair) => pair.start === i).length)
      + sign + ')'.repeat(pairs.filter((pair) => pair.end === i).length)).join(' ');
  }

  /* The pairs that overlap with another pair without lying inside it or around it. */
  function crossingPairs(pairs) {
    const cross = (a, b) => a.start < b.start && b.start <= a.end && a.end < b.end;
    return pairs.filter((a) => pairs.some((b) => cross(a, b) || cross(b, a)));
  }

  /* What the placed parentheses say:
       { verdict: 'crossing' }
       { verdict: 'right' }               the official form of the term
       { verdict: 'other', term }         an official form, but of another term
       { verdict: 'incomplete' }          the right term, but parentheses are missing
       { verdict: 'read', term }          parentheses are missing, and it is read as another term
       { verdict: 'bare', fragment }      an abstraction that is an argument has no parentheses
       { verdict: 'invalid', reason }     not a term */
  function judgePlace(puzzle, pairs) {
    if (crossingPairs(pairs).length > 0) return { verdict: 'crossing' };
    const text = withPairs(puzzle, pairs);
    const attempt = (read) => {
      try { return { term: read(text) }; } catch (error) { return { error }; }
    };
    const official = attempt(Core.parseOfficial);
    if (official.term) {
      return Core.alphaEqual(official.term, puzzle.term) ? { verdict: 'right' } : { verdict: 'other', term: official.term };
    }
    const { term, error } = attempt(Core.parse);
    if (term) return Core.alphaEqual(term, puzzle.term) ? { verdict: 'incomplete' } : { verdict: 'read', term };
    if (error.code === 'bare-abstraction') return { verdict: 'bare', fragment: error.fragment };
    return { verdict: 'invalid', reason: error.reason };
  }

  /* ---------- Free variables ---------- */

  /* A λ-term as a list of tokens, with the answers from the engine. The text keeps its form. */
  function lambdaTokens(source) {
    const text = source.replace(/\\/g, 'λ');
    const places = Core.occurrences(Core.parse(text));
    const tokens = [];
    let end = 0;
    for (const name of Core.tokenize(text).filter((token) => token.type === 'name')) {
      if (name.start > end) tokens.push(plain(text.slice(end, name.start)));
      const { kind } = places.shift();
      tokens.push({ binding: binder, bound, free }[kind](name.text));
      end = name.end;
    }
    if (end < text.length) tokens.push(plain(text.slice(end)));
    return tokens;
  }

  /* The names that have a free occurrence, in the order of the text. */
  function freeNames(tokens) {
    return Array.from(new Set(tokens.filter((token) => token.answer === 'free').map((token) => token.text)));
  }

  /* ---------- Substitution ---------- */

  const problemText = ({ term, variable, argument }) => {
    const simple = Core.parse(term).t === 'var';
    return `${simple ? term : `(${term})`}[${variable} := ${argument}]`;
  };

  /* The problem M[x := N] with everything the game needs: the places where variables are written, and
     for every abstraction a fresh name that occurs nowhere in the problem. */
  function substitutionPuzzle(given) {
    const term = Core.parse(given.term);
    const argument = Core.parse(given.argument);
    const { t: kindOfX, name: x } = Core.parse(given.variable);
    if (kindOfX !== 'var') throw new Error(`"${given.variable}" is not a variable.`);
    const places = Core.occurrences(term);
    const avoid = new Set([x, ...Core.allNames(term), ...Core.allNames(argument)]);
    const freshNames = new Map();
    for (const { kind, path } of places) {
      if (kind !== 'binding') continue;
      freshNames.set(path, Core.fresh(avoid));
      avoid.add(freshNames.get(path));
    }
    return {
      problem: problemText(given),
      term,
      x,
      argument,
      argumentText: given.argument,
      free: Array.from(Core.freeVars(argument)),
      places,
      freshNames,
    };
  }

  /* The abstractions around a place, as entries of `places`. */
  const bindersAround = (puzzle, place) => puzzle.places
    .filter(({ kind, path }) => kind === 'binding' && place.path.startsWith(`${path}b`));

  /* Checks an answer: the sets `renamed` (paths of abstractions) and `replaced` (paths of variables).
       captures   abstractions that capture a free variable of N
       missed     free occurrences of x that were not replaced
       wrong      bound occurrences of x that were replaced */
  function judgeSubstitution(puzzle, renamed, replaced) {
    const ofX = puzzle.places.filter((place) => place.name === puzzle.x && place.kind !== 'binding');
    const freeX = ofX.filter((place) => place.kind === 'free');
    const capturing = new Set(freeX.flatMap((place) => bindersAround(puzzle, place))
      .filter(({ path, name }) => puzzle.free.includes(renamed.has(path) ? puzzle.freshNames.get(path) : name)));
    return {
      captures: Array.from(capturing),
      missed: freeX.filter((place) => !replaced.has(place.path)),
      wrong: ofX.filter((place) => place.kind === 'bound' && replaced.has(place.path)),
    };
  }

  /* The answer that renames only what must be renamed. */
  function solveSubstitution(puzzle) {
    const nothing = new Set();
    const { captures, missed } = judgeSubstitution(puzzle, nothing, nothing);
    return { renamed: new Set(captures.map(({ path }) => path)), replaced: new Set(missed.map(({ path }) => path)) };
  }

  /* The term as it is written after these renamings and replacements. The argument keeps parentheses
     of its own inside an application, so that the reader sees where it went: λw. (y z) w. */
  function substitutionText(puzzle, renamed, replaced) {
    const { argument, argumentText, freshNames } = puzzle;
    const inApplication = argument.t === 'var' ? argumentText : `(${argumentText})`;
    const nameAt = (path, name) => (renamed.has(path) ? freshNames.get(path) : name);
    const binderOf = new Map(puzzle.places.map((place) => [place.path, place.binder]));
    const write = (node, path, applied) => {
      // the argument goes in as one word: print writes it as it is
      if (node.t === 'var' && replaced.has(path)) return Core.variable(applied ? inApplication : argumentText);
      if (node.t === 'var') return Core.variable(nameAt(binderOf.get(path), node.name));
      if (node.t === 'app') return Core.application(write(node.fn, `${path}f`, true), write(node.arg, `${path}a`, true));
      return Core.abstraction(nameAt(path, node.name), write(node.body, `${path}b`, false));
    };
    return Core.print(write(puzzle.term, '', false));
  }

  /* ---------- β-reduction, clause by clause ---------- */

  /* A substitution M[x := N] that is not carried out yet. It may stand in a term like any other node,
     but only this game knows it: the engine never gets a term with a pending substitution. */
  const pendingSubstitution = (body, x, arg) => ({ t: 'sub', body, x, arg });

  /* The leftmost pending substitution as { node, path }, or null. */
  function findPending(term, path = '') {
    if (term.t === 'sub') return { node: term, path };
    if (term.t === 'lam') return findPending(term.body, `${path}b`);
    if (term.t === 'app') return findPending(term.fn, `${path}f`) || findPending(term.arg, `${path}a`);
    return null;
  }

  const CLAUSES = [
    { kind: 'var', name: 'Variable', what: (node) => `the variable ${node.name}` },
    { kind: 'app', name: 'Application', what: () => 'an application' },
    { kind: 'lam', name: 'Abstraction', what: () => 'an abstraction' },
  ];

  /* Applies one clause of the definition of substitution to M[x := N], where the clause is 'var', 'app'
     or 'lam'. The result is { term, message }; if the clause does not fit, the term is null. */
  function applyClause({ body, x, arg }, clause) {
    const rule = CLAUSES.find(({ kind }) => kind === clause);
    if (body.t !== clause) {
      const actual = CLAUSES.find(({ kind }) => kind === body.t);
      return { term: null, message: `Wrong rule: ${rule.name} does not apply, because the highlighted term is ${actual.what(body)}.` };
    }
    const result = (term, text) => ({ term, message: `${rule.name} rule: ${text}` });
    const into = `[${x} := ${Core.print(arg)}]`;
    if (clause === 'var') {
      return body.name === x
        ? result(arg, `${x} is replaced with ${Core.print(arg)}.`)
        : result(body, `${body.name} ≠ ${x}, so ${body.name} is left unchanged.`);
    }
    if (clause === 'app') {
      return result(
        Core.application(pendingSubstitution(body.fn, x, arg), pendingSubstitution(body.arg, x, arg)),
        `${into} goes into both parts.`,
      );
    }
    if (body.name === x) return result(body, `λ${x} binds ${x}, so nothing inside is substituted.`);
    const lam = Core.avoidCapture(body, x, arg);
    return result(
      Core.abstraction(lam.name, pendingSubstitution(lam.body, x, arg)),
      lam === body
        ? `${into} goes under λ${lam.name}. Nothing is captured.`
        : `λ${body.name} is renamed to λ${lam.name}, because it would capture the free ${body.name}. Then ${into} goes under it.`,
    );
  }

  /* ====================================================================== *
   *  Pieces of a page
   * ====================================================================== */

  /* Makes an element. An attribute that is a function, such as onclick, becomes a listener. */
  function h(tag, attributes = {}, ...children) {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
      if (typeof value === 'function') element.addEventListener(name.slice(2), value);
      else if (value !== undefined && value !== false) element.setAttribute(name, value === true ? '' : value);
    }
    element.append(...children);
    return element;
  }

  const inline = (text) => h('code', {}, text);
  const strong = (text) => h('strong', {}, text);
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

  function createButton(label, { primary = false, title, onclick }) {
    return h('button', { type: 'button', class: `btn btn-sm ${primary ? 'btn-primary' : 'btn-outline-secondary'}`, title, onclick }, label);
  }

  /* A part of a term that can be clicked. It is a real button, so Enter, Space and a tap work too.
     The key tells `redraw` which button is the same one after a change. */
  function createToken(label, { key, classes = '', ...attributes }) {
    return h('button', { type: 'button', class: `lg-token ${classes}`.trim(), 'data-key': key, ...attributes }, label);
  }

  /* The box that holds a term. It can get the focus from `redraw`, but it is no stop for the Tab key. */
  const createBox = (label, classes = '') => h('div', { class: `lg-box ${classes}`.trim(), role: 'group', 'aria-label': label, tabindex: -1 });

  /* Adds text to a box. A line may break only at the spaces, never between a parenthesis and a token. */
  function write(parent, text) {
    for (const part of text.split(/( +)/)) {
      if (part !== '') parent.append(part[0] === ' ' ? h('span', { class: 'lg-space' }, part) : part);
    }
  }

  /* Draws the content of a box again. The keyboard focus stays on the same token, or if that is gone,
     on the one that has taken its place, or if there is none, on the box. */
  function redraw(box, draw) {
    const tokens = () => Array.from(box.querySelectorAll('button'));
    const focused = tokens().indexOf(document.activeElement);
    const key = focused < 0 ? null : document.activeElement.dataset.key;
    box.replaceChildren();
    draw();
    if (focused < 0) return;
    const now = tokens();
    const target = now.find((token) => token.dataset.key === key) || now[Math.min(focused, now.length - 1)] || box;
    target.focus({ preventScroll: true });
  }

  /* Writes a term in the abbreviated form. `parts` may give an element for a part of it, from the
     subterm and its path; what it does not give is written as plain text.
       variable, binder   the name of a variable, and λx
       open               the "(" before an argument
       inside, around     an element for a whole subterm, without or with its parentheses */
  function writeTerm(box, term, parts) {
    const make = (part, node, path) => (parts[part] && parts[part](node, path)) || null;
    const put = (parent, part, node, path, text) => {
      const element = make(part, node, path);
      if (element) parent.append(element);
      else write(parent, text);
    };
    const wrap = (parent, part, node, path) => {
      const element = make(part, node, path);
      return element ? parent.appendChild(element) : parent;
    };
    const visit = (parent, node, path, parentheses, isArgument) => {
      const around = wrap(parent, 'around', node, path);
      if (parentheses && isArgument) put(around, 'open', node, path, '(');
      else if (parentheses) write(around, '(');
      const inside = wrap(around, 'inside', node, path);
      if (node.t === 'var') {
        put(inside, 'variable', node, path, node.name);
      } else if (node.t === 'lam') {
        put(inside, 'binder', node, path, `λ${node.name}`);
        write(inside, '. ');
        visit(inside, node.body, `${path}b`, false, false);
      } else if (node.t === 'app') {
        visit(inside, node.fn, `${path}f`, node.fn.t === 'lam' || node.fn.t === 'sub', false);
        write(inside, ' ');
        visit(inside, node.arg, `${path}a`, node.arg.t !== 'var', true);
      } else {                                         // M[x := N], a pending substitution
        visit(inside, node.body, `${path}?`, node.body.t !== 'var', false);
        write(inside, `[${node.x} := ${Core.print(node.arg)}]`);
      }
      if (parentheses) write(around, ')');
    };
    visit(box, term, '', false, false);
  }

  /* While the mouse or the keyboard focus is on a token, everything with its data-group is lit. */
  function lightGroups(box) {
    const light = (event) => {
      const token = event.target.closest('button[data-group]');
      const isMeant = event.type === 'focusin' ? event.target.matches(':focus-visible') : event.pointerType !== 'touch';
      const group = token && isMeant ? token.dataset.group : null;
      box.querySelectorAll('[data-group]').forEach((element) => {
        element.classList.toggle('lg-lit', element.dataset.group === group);
      });
    };
    const dim = () => box.querySelectorAll('.lg-lit').forEach((element) => element.classList.remove('lg-lit'));
    box.addEventListener('pointerover', light);
    box.addEventListener('focusin', light);
    box.addEventListener('pointerleave', dim);
    box.addEventListener('focusout', dim);
  }

  /* The reduction trace: a list of { term, note } that begins with the first term. It shows the first
     term and at most `limit` steps, the latest ones. */
  function createTrace(limit) {
    const list = h('ol', { class: 'lg-trace' });
    const element = h('div', { class: 'lg-trace-box', hidden: true }, h('div', { class: 'lg-trace-title' }, 'Reduction trace'), list);
    const note = (text) => h('span', { class: 'lg-note' }, text);
    const line = (entry, i) => h('li', {},
      h('span', { class: 'lg-arrow' }, ...(i > 0 ? ['→', h('sub', {}, 'β')] : [])),
      h('span', {}, entry.term, ...(entry.note ? [' ', note(`(${entry.note})`)] : [])));
    const show = (entries) => {
      const skipped = Math.max(0, entries.length - 1 - limit);
      const lines = entries.map(line);
      if (skipped > 0) lines.splice(1, skipped, h('li', {}, h('span'), note(`… ${plural(skipped, 'step')} not shown …`)));
      element.hidden = entries.length < 2;
      list.replaceChildren(...lines);
      list.scrollTop = list.scrollHeight;
    };
    return { element, show };
  }

  /* ====================================================================== *
   *  The frame around every game: header, buttons, feedback, fullscreen, keyboard
   * ====================================================================== */

  const frames = [];                                   // the frames of all games on the page

  /*   label           the name of the game for screen readers
       lead            an element for the left side of the header: the tabs or a hint
       buttons         the buttons under the game
       primary         the main one of them: Enter presses it
       previous, next  functions for the buttons Prev and Next and for the keys ← and →
       keys            functions for other keys */
  function createFrame(root, { label, lead, buttons, primary, previous, next, keys = {} }) {
    const counters = h('span', { class: 'lg-counters' });
    const fullscreenButton = createButton('Fullscreen', { title: 'Toggle fullscreen', onclick: toggleFullscreen });
    const stage = h('div', { class: 'lg-stage' });
    const actions = h('div', { class: 'lg-actions' }, ...buttons);
    const feedback = h('div', { class: 'lg-feedback', role: 'status' });
    if (next) {
      actions.append(h('span', { class: 'lg-pager' },
        createButton('← Prev', { title: 'Previous (←)', onclick: previous }),
        createButton('Next →', { title: 'Next (→)', onclick: next })));
    }
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', label);
    root.append(h('div', { class: 'lg-header' }, lead, h('span', { class: 'lg-meta' }, counters, fullscreenButton)), stage, actions, feedback);

    // After a click with the mouse the focus goes to the main button, so that Enter checks the answer.
    // With a finger, or with the keyboard (then the detail of the click is 0), it stays on the token.
    let pointer = '';
    root.addEventListener('pointerdown', (event) => { pointer = event.pointerType; });
    root.addEventListener('click', (event) => {
      const button = pointer === 'mouse' && event.detail > 0 && event.target.closest('button');
      if (!button) return;
      const target = actions.contains(button) || button === fullscreenButton ? button : primary;
      if (target) target.focus({ preventScroll: true });
    });

    // Where a browser has no fullscreen mode for elements (iPhone), the game covers the page instead.
    const covers = () => root.classList.contains('lg-fullscreen');
    function cover(on) {
      root.classList.toggle('lg-fullscreen', on);
      frame.updateFullscreen();
    }
    function toggleFullscreen() {
      if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {});
      else if (covers() || !root.requestFullscreen) cover(!covers());
      else root.requestFullscreen().catch(() => cover(true));
    }

    const frame = {
      root, stage, primary, previous, next, keys,
      solved: false,                                   // then Enter goes to the next puzzle
      isFullscreen: () => document.fullscreenElement === root || covers(),
      updateFullscreen() {
        fullscreenButton.textContent = frame.isFullscreen() ? 'Exit fullscreen' : 'Fullscreen';
        fullscreenButton.setAttribute('aria-pressed', String(frame.isFullscreen()));
      },
      leaveCover: () => covers() && cover(false),
      count: (...texts) => counters.replaceChildren(...texts.map((text) => h('span', {}, text))),
      /* The feedback line. The kind is 'ok', 'warn' or 'err'; without arguments the line is cleared. */
      say(kind, ...parts) {
        frame.solved = false;
        feedback.className = `lg-feedback${kind ? ` lg-${kind}` : ''}`;
        feedback.replaceChildren(...parts);
      },
      /* The same for a solved puzzle. */
      praise(...parts) {
        frame.say('ok', ...parts);
        frame.solved = true;
      },
    };
    frame.updateFullscreen();
    frames.push(frame);
    return frame;
  }

  /* The keys of the game that has the focus or fills the screen. Buttons keep their own keys: Enter and
     Space press the button that has the focus. */
  function onKey(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const frame = frames.find((one) => one.isFullscreen()) || frames.find((one) => one.root.contains(event.target));
    if (!frame) return;
    const control = event.target instanceof Element ? event.target.closest('button, a, input, select, textarea') : null;
    const { primary } = frame;
    if (event.key === 'Escape') {
      frame.leaveCover();
    } else if (event.key === 'Enter') {
      if (!primary || (control && control !== primary)) return;
      event.preventDefault();
      if (event.repeat) return;
      if (frame.solved) frame.next();
      else primary.click();
      primary.focus({ preventScroll: true });
    } else if (control && !control.matches('button, a')) {
      // typing in a field
    } else if (event.key === 'ArrowLeft' && frame.previous) {
      event.preventDefault();
      frame.previous();
    } else if (event.key === 'ArrowRight' && frame.next) {
      event.preventDefault();
      frame.next();
    } else if (frame.keys[event.key]) {
      event.preventDefault();
      frame.keys[event.key]();
    }
  }

  /* Tabs. `select` marks the active one. On a tab the keys ← → Home End go to another tab. A single name
     is a plain title. */
  function createTabs(names, onSelect) {
    if (names.length === 1) return { element: strong(names[0]), select() {} };
    const tabs = names.map((name, i) => h('button', { type: 'button', class: 'lg-tab', role: 'tab', onclick: () => onSelect(i) }, name));
    const onkeydown = (event) => {
      const last = tabs.length - 1;
      const at = tabs.indexOf(event.target);
      const to = { ArrowLeft: at > 0 ? at - 1 : last, ArrowRight: at < last ? at + 1 : 0, Home: 0, End: last }[event.key];
      if (to === undefined || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      tabs[to].focus();
      onSelect(to);
    };
    const select = (active) => tabs.forEach((tab, i) => {
      tab.classList.toggle('lg-active', i === active);
      tab.setAttribute('aria-selected', String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
    });
    return { element: h('div', { class: 'lg-tabs', role: 'tablist', onkeydown }, ...tabs), select };
  }

  /* Tells screen readers that an element is what the tab with this name shows. */
  function markAsPanel(element, name) {
    element.setAttribute('role', 'tabpanel');
    element.setAttribute('aria-label', name);
  }

  /* A game with lists of puzzles, one list for each tab, and the buttons Check, Reset and Show answer.
     `decks` is a list of { name, puzzles, make }. Here make(frame) gives the game for one puzzle:
       panel           the element with the game
       start(puzzle)   shows a puzzle from the beginning
       check()         judges the answer
       answer()        shows the answer
       answerLabel     another label for the button "Show answer" */
  function createDecks(root, label, decks) {
    const used = decks.filter(({ puzzles }) => puzzles.length > 0);
    if (used.length === 0) throw new Error('There are no puzzles.');
    let active = 0;
    const tabs = createTabs(used.map(({ name }) => name), open);
    const check = createButton('Check', { primary: true, title: 'Check (Enter)', onclick: () => modes[active].check() });
    const answer = createButton('Show answer', { onclick: () => modes[active].answer() });
    const frame = createFrame(root, {
      label,
      lead: tabs.element,
      buttons: [check, createButton('Reset', { onclick: () => turn(0) }), answer],
      primary: check,
      previous: () => turn(-1),
      next: () => turn(1),
    });
    const modes = used.map(({ puzzles, make }) => ({ puzzles, number: 0, ...make(frame) }));

    function open(index) {
      active = index;
      const { puzzles, number, answerLabel = 'Show answer' } = modes[active];
      tabs.select(active);
      modes.forEach(({ panel }, i) => { panel.hidden = i !== active; });
      answer.textContent = answerLabel;
      frame.count(`${number + 1} / ${puzzles.length}`);
      frame.say();
    }

    function turn(by) {
      const mode = modes[active];
      mode.number = (mode.number + by + mode.puzzles.length) % mode.puzzles.length;
      mode.start(mode.puzzles[mode.number]);
      open(active);
    }

    modes.forEach((mode, i) => {
      if (modes.length > 1) markAsPanel(mode.panel, used[i].name);
      frame.stage.append(mode.panel);
      mode.start(mode.puzzles[0]);
    });
    open(0);
  }

  /* ====================================================================== *
   *  1. Parentheses
   * ====================================================================== */

  const BARE_RULE = 'An abstraction can stand without parentheses only as the whole term or as the body of another abstraction.';

  function parentheses(root, { strip, place }) {
    createDecks(root, 'Game: parentheses', [
      { name: 'Strip parentheses', puzzles: strip.map(stripPuzzle), make: stripMode },
      { name: 'Place parentheses', puzzles: place.map(placePuzzle), make: placeMode },
    ]);
  }

  function stripMode(frame) {
    const box = createBox('Term with clickable parentheses', 'lg-large');
    const preview = inline('');
    let puzzle;
    let removed;
    lightGroups(box);

    function draw() {
      redraw(box, () => {
        const signs = puzzle.pairs.flatMap(({ open, close }, i) => [{ at: open, pair: i }, { at: close, pair: i }]);
        let end = 0;
        for (const { at, pair } of signs.sort((a, b) => a.at - b.at)) {
          const gone = removed.has(pair);
          write(box, puzzle.text.slice(end, at));
          box.append(createToken(puzzle.text[at], {
            key: at,
            classes: `lg-paren${gone ? ' lg-gone' : ''}`,
            'data-group': pair,
            'aria-label': `${gone ? 'Restore' : 'Remove'} pair ${pair + 1} of parentheses`,
            onclick() {
              if (gone) removed.delete(pair); else removed.add(pair);
              frame.say();
              draw();
            },
          }));
          end = at + 1;
        }
        write(box, puzzle.text.slice(end));
      });
      preview.textContent = withoutPairs(puzzle, removed);
    }

    return {
      answerLabel: 'Show minimal',
      panel: h('div', { class: 'lg-panel' },
        h('p', { class: 'lg-hint' }, 'Remove as many pairs as you can without changing the term. Click any ', inline('('), ' or ', inline(')'),
          ' to remove or restore that matching pair, then press ', strong('Check'), '.'),
        box,
        h('div', { class: 'lg-preview' }, 'Preview: ', preview)),
      start(next) {
        puzzle = next;
        removed = new Set();
        draw();
      },
      check() {
        const { verdict, fragment, grown, term, spare } = judgeStrip(puzzle, removed);
        if (verdict === 'bare' && grown) {
          frame.say('err', 'Without its parentheses this argument takes in what follows: ', inline(fragment), '. ', BARE_RULE);
        } else if (verdict === 'bare') {
          frame.say('err', 'The abstraction ', inline(fragment), ' is an argument here, so it keeps its parentheses. ', BARE_RULE);
        } else if (verdict === 'changed') {
          frame.say('err', 'Meaning changed! That parses as ', inline(Core.printOfficial(term)), ' instead of ', inline(Core.printOfficial(puzzle.term)), '.');
        } else if (spare > 0) {
          frame.say('warn', 'Meaning preserved, but more pairs can be removed.');
        } else {
          frame.praise(`Exact minimal form! Same λ-term with ${plural(puzzle.pairs.length - removed.size, 'pair')} kept.`);
        }
      },
      answer() {
        removed = sparePairs(puzzle);
        draw();
        frame.praise('Minimal form: ', inline(withoutPairs(puzzle, removed)));
      },
    };
  }

  function placeMode(frame) {
    const box = createBox('Term with clickable tokens for placing parentheses', 'lg-large');
    const target = inline('');
    const preview = inline('');
    let puzzle;
    let pairs;
    let anchor;                                        // the number of the first clicked token, or null
    lightGroups(box);

    const warnIfCrossing = () => {
      if (crossingPairs(pairs).length > 0) frame.say('err', 'Pairs cannot cross each other.');
      else frame.say();
    };

    function choose(i) {
      const first = anchor;
      anchor = null;
      if (first === null) {
        anchor = i;
        frame.say();
      } else if (first !== i) {
        const pair = { start: Math.min(first, i), end: Math.max(first, i) };
        if (pairs.some(({ start, end }) => start === pair.start && end === pair.end)) {
          frame.say('warn', 'Those parentheses are already placed. Click a ( or ) to remove them.');
        } else {
          pairs.push(pair);
          warnIfCrossing();
        }
      }
      draw();
    }

    function parenthesis(sign, pair, crossing) {
      const name = `${pair.start}-${pair.end}`;
      return createToken(sign, {
        key: `${sign}${name}`,
        classes: `lg-paren${crossing.includes(pair) ? ' lg-cross' : ''}`,
        'data-group': name,
        'aria-label': `Remove the parentheses around ${puzzle.signs.slice(pair.start, pair.end + 1).join(' ')}`,
        onclick() {
          pairs.splice(pairs.indexOf(pair), 1);
          anchor = null;
          warnIfCrossing();
          draw();
        },
      });
    }

    function draw() {
      const crossing = crossingPairs(pairs);
      redraw(box, () => puzzle.signs.forEach((sign, i) => {
        if (i > 0) write(box, ' ');
        pairs.filter(({ start }) => start === i).sort((a, b) => b.end - a.end)
          .forEach((pair) => box.append(parenthesis('(', pair, crossing)));
        box.append(createToken(sign, {
          key: i,
          classes: `lg-sign${anchor === i ? ' lg-chosen' : ''}`,
          'aria-pressed': String(anchor === i),
          onclick: () => choose(i),
        }));
        pairs.filter(({ end }) => end === i).sort((a, b) => b.start - a.start)
          .forEach((pair) => box.append(parenthesis(')', pair, crossing)));
      }));
      preview.textContent = withPairs(puzzle, pairs);
    }

    return {
      panel: h('div', { class: 'lg-panel' },
        h('div', { class: 'lg-target' }, 'Target: ', target),
        h('p', { class: 'lg-hint' }, 'Give every application and every abstraction its own parentheses. Click a start token and an end token to wrap them in ',
          inline('( ... )'), '. Click any ', inline('('), ' or ', inline(')'), ' to remove that pair.'),
        box,
        h('div', { class: 'lg-preview' }, 'Preview: ', preview)),
      start(next) {
        puzzle = next;
        pairs = [];
        anchor = null;
        target.textContent = puzzle.text;
        draw();
      },
      check() {
        const { verdict, term, fragment, reason } = judgePlace(puzzle, pairs);
        const read = term && inline(Core.printOfficial(term));
        if (verdict === 'crossing') frame.say('err', 'Pairs cannot cross each other.');
        if (verdict === 'right') frame.praise('Correct! Every application and every abstraction has its own parentheses.');
        if (verdict === 'other') frame.say('err', 'Fully parenthesised, but that is a different λ-term: ', read, '.');
        if (verdict === 'incomplete') frame.say('warn', 'Right structure, but some parentheses are still missing.');
        if (verdict === 'read') frame.say('err', 'Not quite — that parses as ', read, '. Wrap every application and every abstraction in parentheses.');
        if (verdict === 'bare') frame.say('err', 'The abstraction ', inline(fragment), ' is an argument here, so it needs its own parentheses. ', BARE_RULE);
        if (verdict === 'invalid') frame.say('err', 'Not a λ-term yet. ', reason);
      },
      answer() {
        pairs = puzzle.answer.slice();
        anchor = null;
        draw();
        frame.praise('Fully parenthesised: ', inline(withPairs(puzzle, pairs)));
      },
    };
  }

  /* ====================================================================== *
   *  2. Free variables
   * ====================================================================== */

  function freeVariables(root, { terms, python, lean }) {
    const inTerm = markMode('FV = ∅, so the term is closed: it is a combinator.');
    const inCode = markMode('FV = ∅: there are no free variables.');
    createDecks(root, 'Game: free and bound variables', [
      { name: 'λ-calculus', puzzles: terms.map(lambdaTokens), make: inTerm },
      { name: 'Python', puzzles: python, make: inCode },
      { name: 'Lean 4', puzzles: lean, make: inCode },
    ]);
  }

  const swatch = (name, text) => h('span', { class: `lg-swatch ${name}` }, text);

  const markMode = (closed) => (frame) => {
    const box = createBox('Expression with clickable variables');
    let tokens;
    let marks;                                         // from the number of a token to 'free' or 'bound'
    let wrong;

    const result = () => {
      const names = freeNames(tokens);
      return names.length ? ['FV = ', inline(`{${names.join(', ')}}`), '.'] : [closed];
    };

    // Every line of the code is an element with its indentation. If it does not fit on the screen, it goes
    // on a little further to the right, and not at the left edge, where Python would begin a new statement.
    const startLine = (indent) => box.appendChild(h('div', { class: 'lg-line', style: `--lg-indent: ${indent}` }));

    function draw() {
      let line;
      const writeLines = (text) => text.split('\n').forEach((part, i) => {
        if (i > 0) line = startLine(part.search(/\S|$/));
        write(line, i > 0 ? part.trimStart() : part);
      });
      const drawToken = (token, i) => {
        if (token.kind === 'text') writeLines(token.text);
        if (token.kind === 'binder') line.append(h('span', { class: 'lg-binding', title: 'Binding occurrence' }, token.text));
        if (token.kind !== 'variable') return;
        const mark = marks.get(i);
        line.append(createToken(token.text, {
          key: i,
          classes: `${mark ? `lg-${mark}` : ''}${wrong.has(i) ? ' lg-wrong' : ''}`,
          'aria-label': `Variable ${token.text}, ${mark ? `marked ${mark}` : 'not marked'}${wrong.has(i) ? ', misclassified' : ''}`,
          onclick() {
            if (!mark) marks.set(i, 'free');
            else if (mark === 'free') marks.set(i, 'bound');
            else marks.delete(i);
            wrong.delete(i);
            frame.say();
            draw();
          },
        }));
      };
      redraw(box, () => {
        line = startLine(0);
        tokens.forEach(drawToken);
      });
    }

    return {
      panel: h('div', { class: 'lg-panel' },
        h('div', { class: 'lg-hint-row' },
          h('p', { class: 'lg-hint' }, 'Click each variable to cycle ', strong('Free'), ' / ', strong('Bound'), ', then press ', strong('Check'), '.'),
          h('div', { class: 'lg-legend', role: 'group', 'aria-label': 'Legend' },
            swatch('lg-binding', 'Binder'), swatch('lg-free', 'Free'), swatch('lg-bound', 'Bound'))),
        box),
      start(next) {
        tokens = next;
        marks = new Map();
        wrong = new Set();
        draw();
      },
      check() {
        const variables = tokens.flatMap((token, i) => (token.kind === 'variable' ? [i] : []));
        const unmarked = variables.filter((i) => !marks.has(i)).length;
        wrong = new Set(unmarked > 0 ? [] : variables.filter((i) => marks.get(i) !== tokens[i].answer));
        draw();
        if (unmarked > 0) {
          frame.say('warn', `Mark every variable occurrence as Free or Bound first (${unmarked} left).`);
        } else if (wrong.size > 0) {
          frame.say('err', `Not quite — ${plural(wrong.size, 'occurrence')} ${wrong.size === 1 ? 'is' : 'are'} misclassified (highlighted in red).`);
        } else {
          frame.praise('Correct! ', ...result());
        }
      },
      answer() {
        marks = new Map(tokens.flatMap((token, i) => (token.kind === 'variable' ? [[i, token.answer]] : [])));
        wrong = new Set();
        draw();
        frame.praise('Answer: ', ...result());
      },
    };
  };

  /* ====================================================================== *
   *  3. Substitution
   * ====================================================================== */

  function substitution(root, { substitute, bugs }) {
    createDecks(root, 'Game: substitution', [
      { name: 'Substitute', puzzles: substitute.map(substitutionPuzzle), make: substituteMode },
      { name: 'Spot the bug', puzzles: bugs, make: bugMode },
    ]);
  }

  /* The line "Problem: (λy. x y)[x := y z]  FV(y z) = {y, z}". */
  function createProblem() {
    const problem = inline('');
    const names = inline('');
    return {
      element: h('div', { class: 'lg-problem' }, strong('Problem:'), problem, names),
      show(text, argumentText) {
        problem.textContent = text;
        names.textContent = `FV(${argumentText}) = {${Array.from(Core.freeVars(Core.parse(argumentText))).join(', ')}}`;
      },
    };
  }

  function substituteMode(frame) {
    const problem = createProblem();
    const box = createBox('Term with clickable binders and target variables');
    const target = inline('x');
    const preview = inline('');
    let puzzle;
    let renamed;                                       // the paths of the renamed abstractions
    let replaced;                                      // the paths of the replaced variables
    let wrong;

    const text = () => inline(substitutionText(puzzle, renamed, replaced));

    const toggle = (set, path) => () => {
      if (!set.delete(path)) set.add(path);
      wrong.delete(path);
      frame.say();
      draw();
    };

    function draw() {
      const { term, x, places, freshNames } = puzzle;
      const mark = (path) => (wrong.has(path) ? ' lg-wrong' : '');
      redraw(box, () => writeTerm(box, term, {
        binder({ name }, path) {
          const isRenamed = renamed.has(path);
          const shown = isRenamed ? freshNames.get(path) : name;
          return createToken(`λ${shown}`, {
            key: path,
            classes: `lg-lambda${isRenamed ? ' lg-renamed' : ''}${mark(path)}`,
            title: isRenamed ? `Click to restore λ${name}` : `Click to α-rename to λ${freshNames.get(path)}`,
            'aria-pressed': String(isRenamed),
            onclick: toggle(renamed, path),
          });
        },
        variable({ name }, path) {
          const place = places.find((one) => one.path === path && one.kind !== 'binding');
          const isRenamed = renamed.has(place.binder);
          const shown = isRenamed ? freshNames.get(place.binder) : name;
          const classes = isRenamed ? ' lg-renamed-name' : '';
          if (name !== x) return h('span', { class: classes.trim() }, shown);
          return createToken(shown, {
            key: path,
            classes: `${replaced.has(path) ? 'lg-replaced' : ''}${classes}${mark(path)}`,
            title: 'Toggle substitution for this occurrence',
            'aria-pressed': String(replaced.has(path)),
            onclick: toggle(replaced, path),
          });
        },
      }));
      preview.textContent = substitutionText(puzzle, renamed, replaced);
    }

    return {
      panel: h('div', { class: 'lg-panel' },
        problem.element,
        h('div', { class: 'lg-hint-row' },
          h('p', { class: 'lg-hint' }, 'Click a ', strong('binder'), ' (', inline('λy'), ') to α-rename it to a fresh variable. Click each ',
            strong('free'), ' occurrence of ', target, ' to replace it.'),
          h('div', { class: 'lg-legend', role: 'group', 'aria-label': 'Legend' },
            swatch('lg-lambda', 'Binder'), swatch('lg-renamed', 'Renamed'), swatch('lg-replaced', 'Replaced'))),
        box,
        h('div', { class: 'lg-preview' }, 'Preview: ', preview)),
      start(next) {
        puzzle = next;
        renamed = new Set();
        replaced = new Set();
        wrong = new Set();
        problem.show(puzzle.problem, puzzle.argumentText);
        target.textContent = puzzle.x;
        draw();
      },
      check() {
        const { captures, missed, wrong: bound_ } = judgeSubstitution(puzzle, renamed, replaced);
        wrong = new Set([...captures, ...missed, ...bound_].map(({ path }) => path));
        draw();
        if (wrong.size === 0) {
          frame.praise('Correct! Result: ', text());
          return;
        }
        const names = captures.map(({ path, name }) => `λ${renamed.has(path) ? puzzle.freshNames.get(path) : name}`);
        frame.say('err', [
          captures.length > 0 && `Variable capture by ${names.join(', ')} — rename ${captures.length > 1 ? 'them' : 'it'} first.`,
          bound_.length > 0 && `${plural(bound_.length, 'bound occurrence')} of ${puzzle.x} should not be replaced.`,
          missed.length > 0 && `${plural(missed.length, 'free occurrence')} of ${puzzle.x} still ${missed.length > 1 ? 'need' : 'needs'} to be replaced.`,
        ].filter(Boolean).join(' '));
      },
      answer() {
        ({ renamed, replaced } = solveSubstitution(puzzle));
        wrong = new Set();
        draw();
        frame.say('warn', 'Answer shown: ', text());
      },
    };
  }

  function bugMode(frame) {
    const problem = createProblem();
    const box = createBox('Proposed substitution result with clickable tokens');
    const validButton = h('button', { type: 'button', class: 'btn btn-sm lg-valid', onclick: () => pick('valid') }, 'No bug — result is valid');
    let puzzle;
    let picked;                                        // the number of a token, 'valid' or null
    let isWrong;                                       // the picked one was checked and is not the answer
    let revealed;

    const hasBug = () => puzzle.proposed.some((token) => token.bug);

    function pick(choice) {
      picked = picked === choice ? null : choice;
      isWrong = false;
      revealed = false;
      frame.say();
      draw();
    }

    function draw() {
      redraw(box, () => puzzle.proposed.forEach((token, i) => {
        if (token.kind === 'text') {
          write(box, token.text);
          return;
        }
        const mark = picked === i ? ` lg-picked${isWrong ? ' lg-wrong' : ''}` : '';
        box.append(createToken(token.text, {
          key: i,
          classes: `${mark}${revealed && token.bug ? ' lg-answer' : ''}`,
          'aria-pressed': String(picked === i),
          onclick: () => pick(i),
        }));
      }));
      const validChosen = picked === 'valid' || (revealed && !hasBug());
      validButton.classList.toggle('lg-chosen', validChosen);
      validButton.classList.toggle('lg-wrong', isWrong && picked === 'valid');
      validButton.setAttribute('aria-pressed', String(validChosen));
    }

    return {
      panel: h('div', { class: 'lg-panel' },
        problem.element,
        h('p', { class: 'lg-hint' }, 'Click the token causing the bug in the proposed result, or press ', strong('No bug — result is valid'), '.'),
        box,
        h('div', {}, validButton)),
      start(next) {
        puzzle = next;
        picked = null;
        isWrong = false;
        revealed = false;
        problem.show(problemText(puzzle), puzzle.argument);
        draw();
      },
      check() {
        if (picked === null) {
          frame.say('warn', 'Pick a suspicious token or press “No bug — result is valid” first.');
          return;
        }
        const valid = !hasBug();
        const right = valid ? picked === 'valid' : picked !== 'valid' && puzzle.proposed[picked].bug;
        isWrong = !right;
        revealed = false;
        draw();
        if (right && valid) {
          frame.praise('Correct! ', puzzle.explain);
        } else if (right) {
          frame.praise('Good catch! ', puzzle.explain, ' Correct result: ', inline(puzzle.correct));
        } else if (valid) {
          frame.say('err', 'That token is fine — the proposed result is actually valid.');
        } else if (picked === 'valid') {
          frame.say('err', 'Not quite — there is a bug in the proposed result. Look for capture, replaced bound variables, or missed free occurrences.');
        } else {
          frame.say('err', 'That token is not the source of the bug. Try clicking another one.');
        }
      },
      answer() {
        picked = null;
        isWrong = false;
        revealed = true;
        draw();
        if (hasBug()) frame.say('warn', 'Answer shown: ', puzzle.explain, ' Correct result: ', inline(puzzle.correct));
        else frame.say('warn', 'Answer shown: Valid. ', puzzle.explain);
      },
    };
  }

  /* ====================================================================== *
   *  4. The β-game
   * ====================================================================== */

  /* The games do not show terms with more variables, applications and abstractions than this. */
  const LARGEST_TERM = 300;
  const TOO_LONG = 'The term after this step is too long to show here. Choose another redex, or press Undo or Reset.';
  const isTooLong = (term) => Core.size(term, LARGEST_TERM) > LARGEST_TERM;

  /* "x := N" for a trace, without N if it is long */
  function substitutionNote(redex) {
    const argument = Core.print(redex.arg);
    return argument.length > 60 ? '' : `${redex.fn.name} := ${argument}`;
  }

  function beta(root, { terms, definitions }) {
    const ANSWER_STEPS = 30;
    const puzzles = terms.map((text) => Core.parse(text, definitions));
    if (puzzles.length === 0) throw new Error('There are no puzzles.');

    const hint = h('p', { class: 'lg-hint' });
    const box = createBox('λ-term with clickable subterms');
    const trace = createTrace(ANSWER_STEPS);
    const check = createButton('', { primary: true, title: 'Check / Next (Enter)', onclick: press });
    const undo = createButton('Undo', { onclick: goBack });
    const ruleButtons = CLAUSES.map(({ kind, name }, i) => h('button', {
      type: 'button', class: 'btn btn-sm lg-rule', title: `Shortcut: ${i + 1}`, onclick: () => chooseClause(clause === kind ? null : kind),
    }, `${i + 1}. ${name}`));
    const rules = h('div', { class: 'lg-rules' },
      h('span', { class: 'lg-rules-label' }, 'Apply substitution rule to the highlighted term:'),
      h('div', { class: 'lg-rules-buttons' }, ...ruleButtons));

    const frame = createFrame(root, {
      label: 'Game: β-reduction',
      lead: hint,
      buttons: [check, undo, createButton('Reset', { onclick: () => load(number) }), createButton('Show answer', { onclick: showAnswer })],
      primary: check,
      previous: () => load(number - 1),
      next: () => load(number + 1),
      keys: Object.fromEntries(CLAUSES.map(({ kind }, i) => [i + 1, () => chooseClause(kind)])),
    });
    frame.stage.append(box, rules);
    root.append(trace.element);

    let number;
    // now = { term, steps, entries, contracting }: the term, the number of β-steps, the trace, and during
    // a substitution { before, note } with the term before the β-step. Undo goes back to an earlier state.
    let now;
    let history;
    let fnPath;                                        // the chosen abstraction
    let argPath;                                       // the chosen argument
    let clause;                                        // the chosen rule
    let wrongPath;

    function deselect() {
      fnPath = null;
      argPath = null;
      clause = null;
      wrongPath = null;
    }

    function load(next) {
      number = (next + puzzles.length) % puzzles.length;
      const term = puzzles[number];
      now = { term, steps: 0, entries: [{ term: Core.print(term) }], contracting: null };
      history = [];
      deselect();
      frame.say();
      draw();
    }

    function advance(state) {
      history.push(now);
      now = { ...now, ...state };
      deselect();
    }

    const afterStep = (term, note) => ({
      term, steps: now.steps + 1, entries: [...now.entries, { term: Core.print(term), note }], contracting: null,
    });

    function goBack() {
      now = history.pop();
      deselect();
      frame.say();
      draw();
    }

    function select(path, isAbstraction) {
      wrongPath = null;
      frame.say();
      if (fnPath === null && isAbstraction) {
        fnPath = path;
      } else if (fnPath === null) {
        wrongPath = path;
        frame.say('err', 'First click the λ of the abstraction ', inline('(λx. M)'), ', or press Done if no redexes remain.');
      } else if (path === fnPath) {
        deselect();
      } else {
        argPath = path === argPath ? null : path;
      }
      draw();
    }

    function chooseClause(kind) {
      if (!findPending(now.term)) return;
      clause = kind;
      frame.say();
      draw();
    }

    /* The main button: applies a rule, contracts the chosen redex or checks that no redex is left. */
    function press() {
      const pending = findPending(now.term);
      wrongPath = null;
      if (pending) applyRule(pending);
      else if (fnPath !== null) contractChosen();
      else checkNormal();
      draw();
    }

    function applyRule({ node, path }) {
      if (!clause) {
        frame.say('warn', 'Choose a substitution rule (1. Variable, 2. Application, or 3. Abstraction) first.');
        return;
      }
      const { term: result, message } = applyClause(node, clause);
      if (!result) {
        frame.say('err', message);
        return;
      }
      const term = Core.replaceAt(now.term, path, result);
      if (findPending(term)) {
        advance({ term });
        frame.say('warn', message);
        return;
      }
      const { before, note } = now.contracting;
      const loops = Core.alphaEqual(before, term);
      advance(afterStep(term, loops ? `${note}, loops!` : note));
      if (loops) frame.say('warn', 'Substitution finished, but this redex reduced to itself (an infinite loop!). Try another redex.');
      else frame.say('ok', `${message} β-step complete.`);
    }

    function contractChosen() {
      const lam = Core.subterm(now.term, fnPath);
      if (argPath === null) {
        frame.say('warn', 'Now click the argument N that ', inline(`(λ${lam.name}. ...)`), ' is applied to, then press Contract redex.');
        return;
      }
      if (!fnPath.endsWith('f')) {
        const path = fnPath;
        deselect();
        wrongPath = path;
        frame.say('err', `Not a β-redex: λ${lam.name} is not applied to an argument here.`);
        return;
      }
      const path = fnPath.slice(0, -1);
      const redex = Core.subterm(now.term, path);
      if (argPath !== `${path}a`) {
        const chosen = Core.subterm(now.term, argPath);
        wrongPath = argPath;
        argPath = null;
        frame.say('err', 'Almost! ', inline(`(${Core.print(lam)})`), ' is applied to ', inline(Core.print(redex.arg)), ', not ', inline(Core.print(chosen)), '. Click the right argument.');
        return;
      }
      if (isTooLong(Core.contract(now.term, path))) {
        frame.say('warn', TOO_LONG);
        return;
      }
      const note = substitutionNote(redex);
      advance({
        term: Core.replaceAt(now.term, path, pendingSubstitution(redex.fn.body, redex.fn.name, redex.arg)),
        contracting: { before: now.term, note: note ? `substitute ${note}` : `λ${redex.fn.name} contracted` },
      });
      frame.say();
    }

    function checkNormal() {
      const left = Core.redexes(now.term).length;
      if (left === 0) frame.praise(`Correct! Reached β-normal form in ${plural(now.steps, 'β-step')}.`);
      else frame.say('err', `Not in β-normal form yet: ${left} β-redex${left === 1 ? ' remains' : 'es remain'}. Select an abstraction and its argument.`);
    }

    function showAnswer() {
      load(number);
      const run = Core.normalize(now.term, 'leftmost-outermost', ANSWER_STEPS, LARGEST_TERM);
      for (const { redex, term } of run.trace) {
        const note = substitutionNote(redex);
        advance(afterStep(term, note ? `substitute ${note}` : `λ${redex.fn.name} contracted`));
      }
      const steps = plural(run.steps, 'β-step');
      if (run.normal) frame.say('warn', 'Answer shown (leftmost-outermost): ', inline(Core.print(run.term)), ` in ${steps}.`);
      else if (run.steps === ANSWER_STEPS) frame.say('warn', `The leftmost-outermost strategy has not reached a β-normal form after ${steps}. The trace shows them.`);
      else frame.say('warn', `The leftmost-outermost strategy has not reached a β-normal form after ${steps}, and the next term is too long to show here.`);
      draw();
    }

    function draw() {
      const pending = findPending(now.term);
      drawHint(pending);
      drawTerm(pending);
      rules.hidden = !pending;
      ruleButtons.forEach((button, i) => {
        button.classList.toggle('lg-chosen', clause === CLAUSES[i].kind);
        button.setAttribute('aria-pressed', String(clause === CLAUSES[i].kind));
      });
      frame.count(`β-steps: ${now.steps}`, `${number + 1} / ${puzzles.length}`);
      undo.disabled = history.length === 0;
      trace.show(now.entries);
    }

    function drawHint(pending) {
      const lam = fnPath !== null && `λ${Core.subterm(now.term, fnPath).name}`;
      check.textContent = 'Done (no redexes)';
      if (pending) {
        check.textContent = 'Apply rule';
        hint.replaceChildren(clause
          ? 'Press Apply rule (or Enter) to apply the selected rule.'
          : 'Step 2: choose a substitution rule (1–3), then press Apply rule (or Enter) to confirm.');
      } else if (argPath !== null) {
        check.textContent = 'Contract redex';
        hint.replaceChildren('Press Contract redex (or Enter) to apply β-reduction to the selected pair.');
      } else if (fnPath !== null) {
        hint.replaceChildren('Now click the argument N that ', inline(`(${lam}. ...)`), ' is applied to, or click ', inline(lam), ' again to deselect.');
      } else {
        hint.replaceChildren('Step 1: click the ', inline('λ'), ' of an abstraction ', inline('(λx. M)'), ', then click the argument ', inline('N'), ' it is applied to.');
      }
    }

    function drawTerm(pending) {
      if (pending) {
        redraw(box, () => writeTerm(box, now.term, {
          inside: (node, path) => node.t === 'sub' && h('span', { class: path === pending.path ? 'lg-pending lg-current' : 'lg-pending' }),
        }));
        return;
      }
      const token = (node, path, label, name) => {
        const isArgument = argPath === path;
        const states = [[fnPath === path, 'lg-function'], [isArgument, 'lg-argument'], [wrongPath === path, 'lg-wrong']];
        let title = `Select ${name} as argument`;
        if (isArgument) title = 'Deselect argument';
        else if (fnPath === path) title = 'Deselect abstraction';
        else if (fnPath === null) title = node.t === 'lam' ? `Select abstraction λ${node.name}` : 'First click a λ abstraction';
        return createToken(label, {
          key: path,
          classes: states.flatMap(([on, name_]) => (on ? [name_] : [])).join(' '),
          title,
          'aria-label': label === '(' && title,
          'aria-pressed': String(isArgument || fnPath === path),
          onclick: () => select(path, node.t === 'lam'),
        });
      };
      const mark = (on, name) => on && h('span', { class: `lg-span ${name}` });
      redraw(box, () => writeTerm(box, now.term, {
        variable: (node, path) => token(node, path, node.name, node.name),
        binder: (node, path) => token(node, path, `λ${node.name}`, `(λ${node.name}. ...)`),
        open: (node, path) => node.t === 'app' && token(node, path, '(', `(${Core.print(node)})`),
        around: (node, path) => node.t === 'app' && mark(argPath === path, 'lg-argument'),
        inside: (node, path) => node.t === 'lam' && (mark(fnPath === path, 'lg-function') || mark(argPath === path, 'lg-argument')),
      }));
    }

    load(0);
  }

  /* ====================================================================== *
   *  5. Strategies
   * ====================================================================== */

  function strategies(root, { terms, definitions }) {
    const SHOWN_STEPS = 10;
    const puzzles = terms.map((entry) => {
      const { label, term } = typeof entry === 'string' ? { label: entry, term: entry } : entry;
      const parsed = Core.parse(term, definitions);
      return { label: label || term, term: parsed, mayLoop: Core.hasLoop(parsed) !== false };
    });
    if (puzzles.length === 0) throw new Error('There are no terms.');

    const tabs = createTabs(puzzles.map(({ label }) => label), load);
    const box = createBox('λ-term in which the λ of every redex is a button');
    const ending = h('span', { class: 'lg-badge' });
    const looping = h('span', { class: 'lg-badge' });
    const badges = h('div', { class: 'lg-badges' }, ending, looping);
    const trace = createTrace(SHOWN_STEPS);
    const undo = createButton('Undo', { onclick: goBack });
    const createChoice = (strategy, choose, label, title) => ({
      choose,
      button: createButton(label, { primary: true, title, onclick: () => contract(choose(current()), strategy) }),
    });
    const choices = [
      createChoice('leftmost-outermost', Core.leftmostOutermost, 'Leftmost-outermost step', 'Contract the leftmost of the redexes that lie in no other redex'),
      createChoice('leftmost-innermost', Core.leftmostInnermost, 'Leftmost-innermost step', 'Contract the leftmost of the redexes that contain no other redex'),
    ];
    const frame = createFrame(root, {
      label: 'Game: reduction strategies',
      lead: tabs.element,
      buttons: [...choices.map(({ button }) => button), undo, createButton('Reset', { onclick: () => load(active) })],
    });
    frame.stage.append(
      badges,
      h('p', { class: 'lg-hint' }, 'Click the ', inline('λ'), ' of a redex to contract it, or let a strategy choose the redex.'),
      box,
    );
    root.append(trace.element);
    lightGroups(box);

    let active;
    let path;                                          // all terms from the first to the current one: { term, note }
    let found;                                         // the kinds of path that were found: { ending, looping }
    let hadChoice;                                     // was there a term with more than one redex?
    let preview = null;                               // the strategy whose button has the mouse or the focus

    const current = () => path[path.length - 1].term;

    function load(index) {
      active = index;
      path = [{ term: puzzles[index].term }];
      found = { ending: false, looping: false };
      tabs.select(index);
      if (puzzles.length > 1) markAsPanel(frame.stage, puzzles[index].label);
      hadChoice = false;
      frame.say();
      if (Core.isNormal(current())) frame.say('ok', 'This term is in β-normal form: it has no redex.');
      draw();
    }

    function goBack() {
      path.pop();
      frame.say();
      draw();
    }

    /* Contracts the redex at a path, which the reader or a strategy has chosen. */
    function contract(at, strategy) {
      const term = current();
      const redex = Core.subterm(term, at);
      const next = Core.contract(term, at);
      if (isTooLong(next)) {
        frame.say('warn', TOO_LONG);
        return;
      }
      const stepsBack = path.slice().reverse().findIndex((earlier) => Core.alphaEqual(earlier.term, next)) + 1;
      const wasOnlyRedex = Core.redexes(term).length === 1;
      const substituted = substitutionNote(redex);
      path.push({
        term: next,
        note: [
          `${strategy ? `${strategy}: ` : ''}λ${redex.fn.name} contracted`,
          ...(substituted ? [substituted] : []),
          ...(stepsBack === 1 ? ['the same term again'] : []),
        ].join(', '),
      });
      if (stepsBack > 0) found.looping = true;
      if (Core.isNormal(next)) found.ending = true;
      draw();
      report(next, { stepsBack, wasOnlyRedex, strategy });
    }

    function report(term, { stepsBack, wasOnlyRedex, strategy }) {
      const both = found.ending && found.looping ? ' You have found both an ending path and a looping path.' : '';
      if (Core.isNormal(term)) {
        const question = puzzles[active].mayLoop
          ? ' Press Undo and choose another redex: is there also a path that loops?'
          : ' Press Reset and choose other redexes: do you arrive at the same term, and after the same number of steps?';
        frame.say('ok', 'This path ends after ', plural(path.length - 1, 'step'), ' in the β-normal form ', inline(Core.print(term)), ': no redex is left.',
          both || (hadChoice ? question : ''));
      } else if (stepsBack > 0) {
        const where = stepsBack === 1 ? 'This step returned the same term' : `This step returned the term of ${stepsBack} steps ago`;
        let consequence = ' This path can go on for ever. Another redex may lead out of the loop.';
        if (stepsBack === 1 && wasOnlyRedex) consequence = ' The term has no other redex, so no path from here reaches a β-normal form.';
        else if (stepsBack === 1 && strategy) consequence = ` The ${strategy} strategy makes the same choice every time, so it never ends here.`;
        frame.say('warn', `${where} (up to α-conversion).${consequence}${both}`);
      } else {
        frame.say();
      }
    }

    function draw() {
      const term = current();
      redraw(box, () => writeTerm(box, term, {
        binder(node, at) {
          const redexPath = at.slice(0, -1);
          if (!at.endsWith('f') || !Core.isRedex(Core.subterm(term, redexPath))) return null;
          const { arg } = Core.subterm(term, redexPath);
          return createToken(`λ${node.name}`, {
            key: at,
            classes: 'lg-redex-button',
            'data-group': redexPath,
            title: `Contract this redex: substitute ${node.name} := ${Core.print(arg)}`,
            onclick: () => contract(redexPath, null),
          });
        },
        inside: (node, at) => Core.isRedex(node) && h('span', { class: 'lg-redex', 'data-group': at }),
      }));
      const redexes = Core.redexes(term).length;
      if (redexes > 1) hadChoice = true;
      badges.hidden = !hadChoice || !puzzles[active].mayLoop;     // the badges are for terms with both kinds of path
      choices.forEach(({ button }) => { button.disabled = redexes === 0; });
      undo.disabled = path.length === 1;
      frame.count(`Steps: ${path.length - 1}`);
      showBadge(ending, 'Ending path', found.ending, 'lg-ok');
      showBadge(looping, 'Looping path', found.looping, 'lg-warn');
      trace.show(path.map((step) => ({ term: Core.print(step.term), note: step.note })));
      lightPreview();
    }

    function showBadge(badge, name, isFound, kind) {
      badge.textContent = isFound ? `${name} found ✓` : name;
      badge.className = `lg-badge${isFound ? ` ${kind}` : ''}`;
    }

    // While the mouse or the focus is on the button of a strategy, the redex that it would choose is lit.
    function lightPreview() {
      const chosen = preview && preview.choose(current());
      box.querySelectorAll('.lg-redex').forEach((element) => {
        element.classList.toggle('lg-lit', preview !== null && element.dataset.group === chosen);
      });
    }
    choices.forEach((choice) => {
      const show = (on) => () => {
        preview = on ? choice : null;
        lightPreview();
      };
      choice.button.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') show(true)(); });
      choice.button.addEventListener('pointerleave', show(false));
      choice.button.addEventListener('focus', () => { if (choice.button.matches(':focus-visible')) show(true)(); });
      choice.button.addEventListener('blur', show(false));
    });

    load(0);
  }

  /* ====================================================================== *
   *  Starting the games of a page
   * ====================================================================== */

  /* For every game: its function, and the keys that a page may set. */
  const GAMES = {
    parentheses: { start: parentheses, settings: ['strip', 'place'] },
    'free-variables': { start: freeVariables, settings: ['terms'] },
    substitution: { start: substitution, settings: ['substitute'] },
    beta: { start: beta, settings: ['terms', 'definitions'] },
    strategies: { start: strategies, settings: ['terms', 'definitions'] },
  };

  /* The puzzles of a game: its own ones, or those from the JSON inside the element. */
  function readPuzzles(element, name) {
    const script = element.querySelector('script[type="application/json"]');
    const given = script ? JSON.parse(script.textContent) : {};
    const { settings } = GAMES[name];
    for (const [key, value] of Object.entries(given)) {
      if (!settings.includes(key)) throw new Error(`The game "${name}" does not know "${key}". It can be given: ${settings.join(', ')}.`);
      if (key !== 'definitions' && !Array.isArray(value)) throw new Error(`"${key}" must be a list.`);
    }
    return { ...PUZZLES[name], ...given };
  }

  /* Starts the game in one element. If that fails, the text of the element stays and the reason is added. */
  function mount(element) {
    if (element.classList.contains('lg-game')) return;
    const fallback = Array.from(element.childNodes);
    const name = element.dataset.game;
    try {
      if (!Object.keys(GAMES).includes(name)) throw new Error(`There is no game "${name}". The games are: ${Object.keys(GAMES).join(', ')}.`);
      const puzzles = readPuzzles(element, name);
      element.replaceChildren();
      element.classList.add('lg-game');
      GAMES[name].start(element, puzzles);
    } catch (error) {
      element.classList.remove('lg-game');
      element.replaceChildren(...fallback, h('p', { class: 'lg-failure' }, `This game could not start. ${error.message}`));
      console.error(`lambda-games.js, game "${name}":`, error);
    }
  }

  const mountAll = (parent = document) => parent.querySelectorAll('.lambda-game').forEach(mount);

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', () => frames.forEach((frame) => frame.updateFullscreen()));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountAll());
    else mountAll();
  }

  return {
    PUZZLES,
    mount,
    mountAll,
    // the rules of the games, for the tests
    rules: {
      stripPuzzle, withoutPairs, judgeStrip, sparePairs,
      placePuzzle, withPairs, crossingPairs, judgePlace,
      lambdaTokens, freeNames,
      problemText, substitutionPuzzle, judgeSubstitution, solveSubstitution, substitutionText,
      pendingSubstitution, findPending, applyClause,
    },
  };
});
