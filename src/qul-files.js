// Identify the original QUL archives without renaming or extracting them.
export function classifyQulFiles(files) {
  const result = {};
  for (const file of files) {
    const name = file.name.toLowerCase();
    const kind = /^taj-indopak-16-lines\.db(?:\s*\(\d+\))?(?:\.zip)?$/.test(name) ? 'layout'
      : /^indopak-nastaleeq\.db(?:\s*\(\d+\))?(?:\.zip)?$/.test(name) ? 'script'
      : /\.(ttf|otf|woff2?)(?:\s*\(\d+\))?(?:\.zip)?$/.test(name) ? 'font' : null;
    if (!kind) throw Error('Unrecognized file: ' + file.name + '. Use the original QUL downloads.');
    if (result[kind]) throw Error('Choose only one ' + kind + ' file.');
    result[kind] = file;
  }
  if (!result.layout || !result.script || !result.font)
    throw Error('Select all three files: Taj layout, IndoPak word database and font.');
  return [result.layout, result.script, result.font];
}
