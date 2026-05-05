import type { GeoItem } from '@/models/geo';

const normalize = (value: string) =>
  value.toLocaleLowerCase('uk-UA').replace(/['`ʼ]/g, '').replace(/\s+/g, ' ').trim();

const isSubsequence = (query: string, target: string): boolean => {
  let queryIndex = 0;

  for (let i = 0; i < target.length && queryIndex < query.length; i += 1) {
    if (target[i] === query[queryIndex]) {
      queryIndex += 1;
    }
  }

  return queryIndex === query.length;
};

const getLevenshteinDistance = (left: string, right: string): number => {
  const rows = left.length + 1;
  const cols = right.length + 1;
  const matrix = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let row = 0; row < rows; row += 1) {
    matrix[row][0] = row;
  }

  for (let col = 0; col < cols; col += 1) {
    matrix[0][col] = col;
  }

  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const substitutionCost = left[row - 1] === right[col - 1] ? 0 : 1;

      matrix[row][col] = Math.min(
        matrix[row - 1][col] + 1,
        matrix[row][col - 1] + 1,
        matrix[row - 1][col - 1] + substitutionCost
      );
    }
  }

  return matrix[left.length][right.length];
};

const getScore = (query: string, target: string): number => {
  if (target.startsWith(query)) {
    return 400 - (target.length - query.length);
  }

  const inclusionIndex = target.indexOf(query);
  if (inclusionIndex >= 0) {
    return 300 - inclusionIndex;
  }

  if (isSubsequence(query, target)) {
    return 200 - (target.length - query.length);
  }

  const maxDistance = query.length <= 4 ? 1 : 2;
  const distance = getLevenshteinDistance(query, target);
  if (distance <= maxDistance) {
    return 100 - distance * 10 - Math.max(0, target.length - query.length);
  }

  return -1;
};

export const rankGeoItems = (items: GeoItem[], query: string): GeoItem[] => {
  const normalizedQuery = normalize(query);
  if (normalizedQuery.length === 0) {
    return items;
  }

  return items
    .map(item => ({
      item,
      score: getScore(normalizedQuery, normalize(item.name)),
    }))
    .filter(entry => entry.score >= 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.item.name.localeCompare(right.item.name, 'uk-UA');
    })
    .map(entry => entry.item);
};
