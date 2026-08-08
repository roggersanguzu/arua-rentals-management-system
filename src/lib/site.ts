export const SITE_URL = "https://aruarentalsmanagement.vercel.app";

export const SITE_NAME = "Arua Rental Property Intelligence";

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}
