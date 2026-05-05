/**
 * Extracts a clean street address from a Zillow URL or returns the raw address.
 */
function extractAddress(input) {
  const trimmed = input.trim();

  // Check if it's a Zillow URL
  if (!trimmed.includes('zillow.com')) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const parts = url.pathname.split('/').filter(Boolean);

    // homedetails URLs: /homedetails/123-Main-St-Brooklyn-NY-11201/12345_zpid/
    // homes URLs: /homes/123-Main-St-Brooklyn-NY/
    const addressSegment = parts.find(
      (p) => p.match(/^\d/) && !p.endsWith('_zpid') && p.includes('-')
    ) || parts.find((p) => p.includes('-') && !p.endsWith('_zpid'));

    if (!addressSegment) return trimmed;

    return formatZillowAddressSegment(addressSegment);
  } catch {
    return trimmed;
  }
}

function formatZillowAddressSegment(segment) {
  const tokens = segment
    .replace(/_(rb|zpid)$/, '')
    .split('-')
    .filter(Boolean);

  if (!tokens.length) return segment;

  let zip = '';
  if (/^\d{5}$/.test(tokens[tokens.length - 1])) {
    zip = tokens.pop();
  }

  let state = '';
  if (/^[A-Za-z]{2}$/.test(tokens[tokens.length - 1] || '')) {
    state = tokens.pop().toUpperCase();
  }

  const streetTypes = /^(Ave|Avenue|St|Street|Rd|Road|Dr|Drive|Blvd|Boulevard|Ln|Lane|Ct|Court|Pl|Place|Ter|Terrace|Way|Pkwy|Parkway)$/i;
  const directional = /^(N|S|E|W|NE|NW|SE|SW)$/i;

  let splitIndex = -1;
  for (let i = 1; i < tokens.length; i += 1) {
    if (streetTypes.test(tokens[i])) {
      splitIndex = i;
      if (directional.test(tokens[i + 1] || '')) {
        splitIndex += 1;
      }
      break;
    }
  }

  if (splitIndex === -1) {
    splitIndex = Math.max(0, tokens.length - 2);
  }

  const street = tokens.slice(0, splitIndex + 1);
  const city = tokens.slice(splitIndex + 1);
  const streetPart = street.map(formatToken).join(' ');
  const cityPart = city.map(formatToken).join(' ');

  if (!streetPart) return segment;

  return [streetPart, [cityPart, state, zip].filter(Boolean).join(', ').replace(/, (\d{5})$/, ' $1')]
    .filter(Boolean)
    .join(', ');
}

function formatToken(token) {
  if (/^\d+[A-Za-z]?$/.test(token)) return token.toUpperCase();
  if (/^(N|S|E|W|NE|NW|SE|SW)$/i.test(token)) return token.toUpperCase();
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}

module.exports = { extractAddress, formatZillowAddressSegment };
