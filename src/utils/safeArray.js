export default function safeArray(v) {
  return Array.isArray(v) ? v : [];
}