/**
 * Expo Router Middleware for handling SPA routing
 *
 * This file handles client-side routing for the web build.
 * Place this in the root of your project and configure it in your server.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function handleRequest(req: any): any {
  const url = new URL(req.url);

  // Get the pathname
  const pathname = url.pathname;

  // List of static file extensions to ignore
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot'];

  // Check if the pathname has a file extension
  const hasExtension = staticExtensions.some((ext: string) => pathname.endsWith(ext));

  // If it's a static file, return null to let the server handle it
  if (hasExtension) {
    return null;
  }

  // For all other routes, return null to let Expo Router handle them client-side
  return null;
}
