export function exampleImage(data, name) {
  const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), (c) => c.charCodeAt(0));
  return new File([bytes], name, { type: data.slice(5, data.indexOf(';')) });
}
