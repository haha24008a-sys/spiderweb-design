// demo designs shared by library.html and the quote picker on index.html
{ // block scope: keeps TYPES/D out of the global scope (pages read window.LIB)
const TYPES = { cafe: 'Café', barber: 'Barber', salon: 'Hair salon', western: 'Western restaurant', japanese: 'Japanese restaurant', reno: 'Renovation', portfolio: 'Portfolio' };
const D = [
  ['48-5', 'cafe', 'Cosy café', 'Warm candlelit photos and a soft serif headline.'],
  ['76-5', 'cafe', 'Swiss modernist', 'Huge bold type, primary red and blue, no frills.'],
  ['76-11', 'cafe', 'Botanical', 'Cream, greenery and a slow, elegant italic.'],
  ['140-314', 'cafe', 'Retro counter', 'Sky blue and cream, like a 70s diner menu card.'],
  ['140-318', 'cafe', 'After hours', 'Dark, moody and lit like a late-night bar.'],
  ['152-2', 'cafe', 'Daybreak', 'Friendly mascot, bright green and a full homepage.'],
  ['48-13', 'barber', 'Vintage poster', 'Sunburst lines and big red letterpress type.'],
  ['76-3', 'barber', 'Art deco', 'Black and gold, for a premium grooming lounge.'],
  ['76-9', 'barber', 'Industrial', 'Black and white photos with condensed, loud type.'],
  ['48-11', 'salon', 'Editorial', 'Deep wine red and a fashion-magazine portrait.'],
  ['76-23', 'salon', 'Pop zine', 'Neon gradients and sticker labels, made to be bold.'],
  ['48-3', 'western', 'Burger diner', 'Food-first photo, chunky type and a scrolling ticker.'],
  ['76-15', 'western', 'Steakhouse', 'Dark wood, fire and a gold script accent.'],
  ['76-17', 'western', 'Farmhouse', 'Forest green and hand-drawn charm for a family table.'],
  ['76-13', 'japanese', 'Woodblock', 'Night river scene inspired by Japanese prints.'],
  ['76-25', 'japanese', 'Izakaya', 'Red lanterns, neon and vertical Japanese type.'],
  ['48-7', 'reno', 'Blueprint', 'Electric blue with architect grid lines.'],
  ['76-7', 'reno', 'Modern showroom', 'Warm wood interiors and a calm serif.'],
  ['76-19', 'reno', 'Workshop scrapbook', 'Taped photos, notes and a handmade feel.'],
  ['pf-aisyah', 'portfolio', 'Designer', 'Huge black type, a work grid and one loud orange.'],
  ['pf-ethan', 'portfolio', 'Student', 'Dark code style with projects, skills and a CV button.'],
  ['pf-nadia', 'portfolio', 'Writer', 'Cream paper, green serif and a list of published work.'],
  ['pf-alex', 'portfolio', 'Design student', 'A big portrait, huge lime type and a style index.'],
  ['pf-ellis', 'portfolio', 'Photographer', 'Quiet serif type and big photos on warm paper.'],
  ['pf-maya', 'portfolio', 'Doctor', 'Calm teal, credentials, experience and office hours.']
].map(([id, t, name, desc]) => ({ id, t, name, desc }));
// live client sites (values match the quote form's existing look values)
const LIVE = [
  ['Jia Li Coffee', 'Clean and classic', 'assets/work/jiali.webp', 'Jia Li Coffee Roaster, live'],
  ['Inori', 'Bold and elegant', 'assets/work/inori.webp', 'Inori, live demo'],
  ['Northline Barbers', 'Dark and cinematic', 'assets/work/barber.webp', 'Northline Barbers, live demo'],
  ['Maison Lune', 'Soft and luxe', 'assets/work/salon.webp', 'Maison Lune Hair, live demo']
].map(([value, name, img, desc]) => ({ value, name, img, desc, t: 'live' }));
D.forEach(d => { d.value = `${TYPES[d.t]} demo: ${d.name}`; d.img = `assets/library/${d.id}-t.webp`; });
window.LIB = { TYPES, D, LIVE };
}
