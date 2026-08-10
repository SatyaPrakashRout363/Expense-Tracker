// The app's form <label> elements aren't associated with their <input>/<select>
// via htmlFor/id (just rendered as a sibling), so Playwright's getByLabel() can't
// find them. This locates the sibling form control that immediately follows a
// label with the given exact text instead.
function fieldByLabel(scope, label) {
  return scope.locator('label', { hasText: new RegExp(`^${label}$`) }).locator('xpath=following-sibling::*[1]');
}

module.exports = { fieldByLabel };
