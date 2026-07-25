async function run() {
  const r = await fetch('http://localhost:3000/');
  const html = await r.text();
  const m = html.match(/<link[^>]*rel=\"stylesheet\"[^>]*href=\"([^\"]+)\"[^>]*>/);
  if (m) {
    const cssR = await fetch('http://localhost:3000' + m[1]);
    const css = await cssR.text();
    console.log('lg:sticky exists:', css.includes('lg:sticky'));
  } else {
    console.log('No CSS link found');
  }
}
run();
