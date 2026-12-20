import { Html, Head, Main, NextScript } from "next/document";
import React from "react";
import { DarkModeScript } from "../../src/DarkMode";
import { JSServerStyles } from "../../src/jss";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <JSServerStyles />
        <DarkModeScript />
      </Head>
      <body>
        <Main />
        <NextScript />
        <style>{`
          #__next {
            min-height: 100%;
            width: 100%;
          }
        `}</style>
      </body>
    </Html>
  );
}
