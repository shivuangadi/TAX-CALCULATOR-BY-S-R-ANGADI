/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "402b66900e731ca748771b6fc5e7a068"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "7d0da9eb1877a8803f9be30693a038df"
  }, {
    "url": "pwa-512x512.png",
    "revision": "f1b57ac3534593791441c57d4a186f6e"
  }, {
    "url": "pwa-192x192.png",
    "revision": "08e7ce920a5d0fa9bc3b5bcdee59f8ae"
  }, {
    "url": "index.html",
    "revision": "b8c8288534ea300b382c58b6aa61af86"
  }, {
    "url": "icon.svg",
    "revision": "d77bd39d37b59217f368e4cfe9863070"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ea96dbd75ccc8b613df55589fdf33adf"
  }, {
    "url": "app-logo.png",
    "revision": "f1b57ac3534593791441c57d4a186f6e"
  }, {
    "url": "assets/purify.es-BQJV6A36.js",
    "revision": null
  }, {
    "url": "assets/index.es-TVoj-mM9.js",
    "revision": null
  }, {
    "url": "assets/index-Bg_CLY2a.css",
    "revision": null
  }, {
    "url": "assets/index-BZfTzfsR.js",
    "revision": null
  }, {
    "url": "assets/html2canvas-aqhUympa.js",
    "revision": null
  }, {
    "url": "app-logo.png",
    "revision": "f1b57ac3534593791441c57d4a186f6e"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ea96dbd75ccc8b613df55589fdf33adf"
  }, {
    "url": "icon.svg",
    "revision": "d77bd39d37b59217f368e4cfe9863070"
  }, {
    "url": "pwa-192x192.png",
    "revision": "08e7ce920a5d0fa9bc3b5bcdee59f8ae"
  }, {
    "url": "pwa-512x512.png",
    "revision": "f1b57ac3534593791441c57d4a186f6e"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "7d0da9eb1877a8803f9be30693a038df"
  }, {
    "url": "manifest.webmanifest",
    "revision": "e8cc9f99c306660bca4ea017ac0fe0a0"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//, /^\/__\//]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-stylesheets",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-webfonts",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 30,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
