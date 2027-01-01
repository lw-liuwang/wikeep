import assert from 'node:assert/strict';
import { test } from 'node:test';
// @ts-expect-error The browser plugin is plain JavaScript by design.
import { splitCardParts } from '../src/plugins/board/client.js';

test('does not mark email addresses as mentions', () => {
  assert.deepEqual(splitCardParts('Contact mia@example.com'), [
    { text: 'Contact mia@example.com', marked: false },
  ]);
});

test('marks a full name as one mention', () => {
  assert.deepEqual(splitCardParts('Assign this to @Mia Lee', ['Mia Lee']), [
    { text: 'Assign this to ', marked: false },
    { text: '@Mia Lee', marked: true },
  ]);
});

test('keeps hashtags while ignoring a hash in a language name', () => {
  assert.deepEqual(splitCardParts('Use #tag when writing C# code'), [
    { text: 'Use ', marked: false },
    { text: '#tag', marked: true },
    { text: ' when writing C# code', marked: false },
  ]);
});

test('ends a tag before the next capitalized word', () => {
  assert.deepEqual(splitCardParts('#urgent Fix the login page'), [
    { text: '#urgent', marked: true },
    { text: ' Fix the login page', marked: false },
  ]);
});

test('ends a mention before a word outside the known name', () => {
  assert.deepEqual(splitCardParts('@Mia Review the doc', ['Mia Lee']), [
    { text: '@Mia', marked: true },
    { text: ' Review the doc', marked: false },
  ]);
});

test('marks only the first word of a name when people are unavailable', () => {
  assert.deepEqual(splitCardParts('@Mia Lee'), [
    { text: '@Mia', marked: true },
    { text: ' Lee', marked: false },
  ]);
});
