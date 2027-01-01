import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { releaseNotesForVersion } from '../shared/releaseNotes.js';

const projectRoot = process.cwd();

test('the login screen keeps release notes out of the sign-in flow', () => {
  const version = JSON.parse(
    fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')
  ).version;
  const notes = releaseNotesForVersion(version);
  const login = fs.readFileSync(
    path.join(projectRoot, 'src', 'components', 'Auth', 'FamilyLoginScreen.jsx'),
    'utf8'
  );
  const germanReadme = fs.readFileSync(
    path.join(projectRoot, 'README.de.md'),
    'utf8'
  );
  const serviceWorker = fs.readFileSync(
    path.join(projectRoot, 'public', 'sw.js'),
    'utf8'
  );
  assert.equal(notes.version, version);
  assert.doesNotMatch(login, /ReleasePreviewCard/);
  assert.match(germanReadme, new RegExp(`Release-${version}`));
  assert.match(serviceWorker, new RegExp(`lx-familie-v${version}`));
  assert.deepEqual(
    notes.highlights.map(highlight => highlight.id),
    [
      'bring-catalog',
      'recipe-quantities',
      'calendar-cleanup'
    ]
  );
});
