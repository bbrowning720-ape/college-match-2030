const outlet = document.getElementById('explore');
const params = new URLSearchParams(location.search);
const schoolId = params.get('school');
const photoTab = params.get('photo');
const back = document.getElementById('back');
if (photoTab === 'field') back.href = './?photo=field';

const topics = [
  ['housing', 'Where would I live?'],
  ['study', 'What could I study?'],
  ['softball', 'What does softball look like here?'],
  ['life', 'What could I do outside class?'],
  ['cost', 'What might it cost?']
];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(label, url, className) {
  const a = element('a', label, className);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

async function readData(name) {
  const response = await fetch('data/' + name + '.json', {cache: 'no-cache'});
  if (!response.ok) throw new Error('Could not open ' + name);
  return response.json();
}

function campusPhoto(media) {
  const photo = media?.campus;
  if (!photo?.url) return null;
  const figure = element('figure', '', 'explore-photo');
  const image = element('img');
  image.alt = photo.alt || '';
  image.addEventListener('error', () => figure.remove(), {once: true});
  image.src = photo.url;
  figure.append(image);
  const caption = element('figcaption');
  if (photo.alt) caption.append(element('span', photo.alt));
  if (photo.credit && photo.page) {
    const credit = element('details');
    credit.append(element('summary', 'Photo credit'), link(photo.credit, photo.page));
    caption.append(credit);
  }
  if (caption.hasChildNodes()) figure.append(caption);
  return figure;
}

function render(school, record, media) {
  document.title = 'Explore ' + school.name + ' · College Match 2030';
  const header = element('header', '', 'explore-heading');
  header.append(
    element('h1', school.name),
    element('p', school.loc + ' · ' + school.div, 'muted'),
    link('Visit the school website', record.site)
  );
  outlet.replaceChildren(header);
  const photo = campusPhoto(media);
  if (photo) outlet.append(photo);

  const map = element('section', '', 'explore-panel explore-map');
  map.append(
    element('h2', 'Picture a day on campus'),
    element('p', 'Get your bearings, then look up these four stops. A softball field or housing may be off campus.')
  );
  const stops = element('ul', '', 'explore-stops');
  for (const [i, label] of ['Live', 'Eat', 'Study', 'Play'].entries()) {
    const stop = element('li');
    stop.append(element('strong', label), element('span', record.places[i]));
    stops.append(stop);
  }
  const mapLinks = element('div', '', 'explore-map-links');
  mapLinks.append(link(record.mapLabel || 'Open campus map', record.map, 'explore-primary'));
  if (record.tour !== record.map) mapLinks.append(link(record.tourLabel || 'See tour options', record.tour));
  map.append(stops, mapLinks);
  outlet.append(map);

  for (const [key, heading] of topics) {
    const [summary, label, url] = record[key];
    const section = element('section', '', 'explore-panel');
    section.append(element('h2', heading), element('p', summary), link(label, url));
    outlet.append(section);
  }

  const question = element('aside', '', 'explore-question');
  question.append(element('h2', 'Ask on a visit'), element('p', record.question));
  outlet.append(question);
}

async function startExplore() {
  try {
    const [records, schools, media] = await Promise.all([
      readData('explore'), readData('schools'), readData('media').catch(() => ({}))
    ]);
    const school = schools.find(item => item.id === schoolId);
    if (!school || !Object.hasOwn(records, schoolId)) {
      outlet.replaceChildren(element('h1', 'Explore a school'), element('p', 'This school’s Explore page is still in progress.'));
      return;
    }
    render(school, records[schoolId], media[schoolId]);
  } catch {
    outlet.replaceChildren(element('h1', 'Explore a school'), element('p', 'The school details didn’t load. Try refreshing the page.'));
  } finally {
    outlet.setAttribute('aria-busy', 'false');
  }
}

startExplore();
