import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import manifest from '../package.json' with { type: 'json' };

function loadStylesheet(url, imports = new Set()) {
  if (imports.has(url)) return imports;
  imports.add(url);
  const css = readFileSync(new URL(url), 'utf8');
  assert.doesNotMatch(css, /@(apply|reference|theme)\b/);
  for (const [, specifier] of css.matchAll(/@import\s+['"]([^'"]+)['"]/g)) {
    assert.match(specifier, /^\.\.?\//);
    loadStylesheet(new URL(specifier, url).href, imports);
  }
  return imports;
}

test('each public component stylesheet resolves its tokens without a Tailwind build', () => {
  const main = loadStylesheet(import.meta.resolve('@glibs/styles'));
  const tokens = import.meta.resolve('@glibs/styles/tokens.css');
  for (const path of Object.keys(manifest.exports)) {
    if (!path.startsWith('./components/')) continue;
    const component = import.meta.resolve('@glibs/styles' + path.slice(1));
    assert.ok(
      main.has(component),
      path + ' is missing in the aggregate stylesheet',
    );
    assert.ok(loadStylesheet(component).has(tokens), path + ' needs tokens');
  }
});

test('the public token stylesheet loads the theme colors', () => {
  const tokens = import.meta.resolve('@glibs/styles/tokens.css');
  const themeColors = new URL('./themes/colors.css', tokens).href;
  assert.ok(loadStylesheet(tokens).has(themeColors));
});

test('Pagination and SearchBar can be styled independently of the React package', () => {
  const button = import.meta.resolve('@glibs/styles/components/button.css');
  const field = import.meta.resolve('@glibs/styles/components/field.css');
  const input = import.meta.resolve('@glibs/styles/components/input.css');
  const search = loadStylesheet(
    import.meta.resolve('@glibs/styles/components/search-bar.css'),
  );
  const pagination = loadStylesheet(
    import.meta.resolve('@glibs/styles/components/pagination.css'),
  );
  assert.ok(search.has(button));
  assert.ok(search.has(field));
  assert.ok(search.has(input));
  assert.ok(pagination.has(button));
});
