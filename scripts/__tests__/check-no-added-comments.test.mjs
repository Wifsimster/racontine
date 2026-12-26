import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addedLines, commentLines, familyOf, findAddedComments, isDirective, isGenerated } from '../check-no-added-comments.mjs';

test('familyOf picks the comment syntax from the path', () => {
  assert.equal(familyOf('apps/expo/App.tsx'), 'c');
  assert.equal(familyOf('scripts/check.sh'), 'hash');
  assert.equal(familyOf('.github/workflows/ci.yml'), 'hash');
  assert.equal(familyOf('README.md'), null);
  assert.equal(familyOf('docs/tickets/01.ts'), null);
  assert.equal(familyOf('node_modules/x/index.js'), null);
});

test('commentLines finds full-line, trailing and block comments', () => {
  const source = [
    'const a = 1;',
    '// note',
    'const b = 2; // trailing',
    '/*',
    ' still inside',
    '*/',
    'const c = 3;',
  ].join('\n');
  assert.deepEqual([...commentLines(source, 'c').keys()], [2, 3, 4, 5, 6]);
});

test('commentLines ignores comment markers inside strings and URLs', () => {
  const source = [
    "const url = 'https://example.com';",
    'const s = "// not a comment";',
    'const t = `/* nor this */`;',
  ].join('\n');
  assert.deepEqual([...commentLines(source, 'c').keys()], []);
});

test('commentLines ignores an escaped slash that ends a regex literal', () => {
  const source = 'const SKIPPED = /(^|\\/)docs\\//;';
  assert.deepEqual([...commentLines(source, 'c').keys()], []);
});

test('commentLines handles hash comments and keeps the shebang', () => {
  const source = ['#!/usr/bin/env bash', '# note', 'echo "a # b"', 'echo $# args', 'run # trailing'].join('\n');
  assert.deepEqual([...commentLines(source, 'hash').keys()], [2, 5]);
});

test('addedLines reads the new line ranges of each file', () => {
  const diff = ['+++ b/a.ts', '@@ -1,0 +2,2 @@', '+x', '+y', '@@ -9 +11 @@', '+z', '+++ /dev/null'].join('\n');
  assert.deepEqual([...addedLines(diff).get('a.ts')], [2, 3, 11]);
});

test('findAddedComments flags only added comment lines and spares directives', () => {
  const file = [
    '// old comment',
    'const a = 1;',
    '// new comment',
    '// eslint-disable-next-line no-console',
    'console.log(a);',
  ].join('\n');
  const diff = [
    '+++ b/a.ts',
    '@@ -2,0 +3,3 @@',
    '+// new comment',
    '+// eslint-disable-next-line no-console',
    '+console.log(a);',
  ].join('\n');
  const violations = findAddedComments(diff, () => file);
  assert.deepEqual(
    violations.map((v) => [v.path, v.line]),
    [['a.ts', 3]],
  );
});

test('findAddedComments leaves non code files alone', () => {
  const diff = ['+++ b/README.md', '@@ -0,0 +1 @@', '+# Title'].join('\n');
  assert.deepEqual(
    findAddedComments(diff, () => '# Title'),
    [],
  );
});

test('isDirective accepts tool directives only at the start of the comment', () => {
  for (const text of [
    '// eslint-disable-next-line no-console',
    '/* istanbul ignore next */',
    ' * @jsx h',
    '/// <reference types="node" />',
    '//go:build linux',
    '# syntax=docker/dockerfile:1',
    '# shellcheck disable=SC2086',
    '# noqa: E501',
    '# pragma: no cover',
    '# -*- coding: utf-8 -*-',
    '# coding=utf-8',
    '// SPDX-License-Identifier: MIT',
    '// Copyright 2026 Example',
    '#!/usr/bin/env python3',
    "const page = import(/* webpackChunkName: \"page\" */ './page');",
  ]) {
    assert.equal(isDirective(text), true, text);
  }
  for (const text of [
    '# pragma: explique le choix',
    '# explique le choix, pragma',
    '// voir Copyright plus bas',
    '# on garde noqa ici',
    '// encoding: coding=utf-8 explained',
    '# ce bloc gere le shellcheck',
    '*/',
  ]) {
    assert.equal(isDirective(text), false, text);
  }
});

test('racontine exemptions: bundler magic comments, migrations and generated files', () => {
  assert.equal(isDirective('import(/* @vite-ignore */ url)'), true);
  assert.equal(isDirective('// oxlint-disable-next-line no-console'), true);
  assert.equal(isDirective('/** @deprecated use isSelected */'), false);
  assert.equal(familyOf('server/drizzle/0007_new.sql'), null);
  assert.equal(familyOf('server/drizzle/meta/_journal.json'), null);
  assert.equal(familyOf('web/src/routes.gen.ts'), null);
  assert.equal(familyOf('.env.example'), 'hash');
  assert.equal(familyOf('server/src/db/schema.ts'), 'c');
});

test('commentLines finds HTML comments, inline and across lines', () => {
  const source = ['<div>', '<!-- note -->', '<p>a</p> <!-- trailing -->', '<!--', 'inside', '-->', '<p>b</p>'].join('\n');
  assert.deepEqual([...commentLines(source, 'html').keys()], [2, 3, 4, 5, 6]);
  assert.equal(familyOf('web/index.html'), 'html');
});

test('commentLines keeps a multi-line template literal as a string', () => {
  const source = ['const t = `', '/** field doc */', '// not a comment either', '`;', '// real comment'].join('\n');
  assert.deepEqual([...commentLines(source, 'c').keys()], [5]);
});

test('config files with hash comments are checked, lockfiles and generated files are not', () => {
  assert.equal(familyOf('web/nginx.conf'), 'hash');
  assert.equal(familyOf('.dockerignore'), 'hash');
  assert.equal(familyOf('web/.gitignore'), 'hash');
  assert.equal(familyOf('pnpm-lock.yaml'), null);
  assert.equal(familyOf('web/src/components/marque.generated.ts'), null);
});

test('findAddedComments skips a file whose header marks it generated', () => {
  const file = ['// GÉNÉRÉ, NE PAS ÉDITER À LA MAIN', 'export const a = {', '  /** doc */', '  b: 1,', '};'].join('\n');
  const diff = ['+++ b/web/src/brand.ts', '@@ -0,0 +1,5 @@', '+x'].join('\n');
  assert.equal(isGenerated(file), true);
  assert.deepEqual(findAddedComments(diff, () => file), []);
  assert.equal(isGenerated('const a = 1;\nexport const generated = true;'), false);
});
