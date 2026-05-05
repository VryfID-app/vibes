function toBase64(value) {
  return btoa(encodeURIComponent(value).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  ));
}

function fromBase64(value) {
  const bytes = atob(value);
  const encoded = Array.from(bytes, (char) =>
    `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`
  ).join('');
  return decodeURIComponent(encoded);
}

export function encodeSharePayload(payload) {
  return toBase64(JSON.stringify(payload));
}

export function decodeSharePayload(value) {
  return JSON.parse(fromBase64(value));
}
