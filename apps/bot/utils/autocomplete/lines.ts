import { lines } from '../constants/lines';

type LineChoice = { name: string; value: string };

const MAX_CHOICES = 25; // set by discord
const BUS_ROUTE = /^[a-z]{0,2}\d{1,3}$/; // 25, N25, SL1...

// hammersmith and city / waterloo and city fix
function normalise(text: string): string {
  return text.toLowerCase().replace(/&|\band\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
}

// autocomplete
export function suggestLines(query: string): LineChoice[] {
  const words = normalise(query).split(' ').filter(Boolean);
  const choices = lines
    .filter(line => {
      const searchable = normalise(`${line.name} ${line.mode} line`).split(' ');
      return words.every(word => searchable.some(other => other.startsWith(word)));
    })
    .map(line => ({ name: `${line.name} (${line.mode})`, value: line.id }));

  // EXCEPT IF IT LOOKS LIKE A BUS ROUTE CAUSE THEN THE LIST WOULD BE HUGE
  const route = normalise(query).replace(/ /g, '');
  if (BUS_ROUTE.test(route) && !lines.some(line => line.id === route)) {
    choices.unshift({ name: `Bus route ${route.toUpperCase()}`, value: route });
  }
  return choices.slice(0, MAX_CHOICES);
}

// match to line id
export function toLineId(input: string): string {
  const text = normalise(input);
  const withoutLine = text.replace(/ line$/, '');
  const match = lines.find(line => [line.id, line.name].some(known => normalise(known).replace(/ line$/, '') === withoutLine));
  return match?.id ?? withoutLine.replace(/ /g, '-'); // TfL knows more than we list (bus routes and national rail)
}
