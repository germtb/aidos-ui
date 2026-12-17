import { MDXProvider } from "@mdx-js/react";
import type { MDXComponents } from "mdx/types";
import Prism from "prismjs";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-bash";
import React, { useEffect, useRef, useState } from "react";
import { PropsWithChildren } from "react";
import { H1, H2, H3, H4, Li, P, Span } from "../../src/Text";
import { BaseLink } from "../../src/BaseLink";
import { BaseView } from "../../src/BaseView";
import { IconButton } from "../../src/IconButton";
import { ListDivider } from "../../src/ListDivider";
import { Table as CoreTable } from "../../src/Table";
import { cssVar } from "../../src/jss";
import { GeistMono } from "geist/font/mono";

const TableContext = React.createContext(false);

function CodeBlock(props: {
  children?: React.ReactElement<{ className?: string; children?: string }>;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const childProps = props.children?.props;
  const className = childProps?.className ?? "";
  const raw =
    typeof childProps?.children === "string"
      ? childProps.children.replace(/\n$/, "")
      : "";
  const lang = className.match(/language-(\w+)/)?.[1] ?? "";
  const grammar = lang ? Prism.languages[lang] : undefined;
  const highlighted = grammar ? Prism.highlight(raw, grammar, lang) : null;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = () => {
    if (!raw || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(raw).then(() => {
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <BaseView
      jss={{
        position: "relative",
        margin: `${cssVar("--spacing-l")} 0`,
        borderRadius: cssVar("--border-radius-l"),
        backgroundColor: cssVar("--overlay-background"),
        border: `1px solid ${cssVar("--divider")}`,
        overflow: "hidden",
      }}
    >
      <pre
        tabIndex={-1}
        className={`aidos-code ${GeistMono.className} ${className}`.trim()}
        style={{
          margin: 0,
          padding: "14px 44px 14px 18px",
          overflowX: "auto",
          fontSize: 13,
          lineHeight: 1.65,
          color: cssVar("--primary-text"),
          tabSize: 2,
          outline: "none",
        }}
      >
        {highlighted != null ? (
          <code
            className={className}
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        ) : (
          <code className={className}>{raw}</code>
        )}
      </pre>
      {raw && (
        <BaseView
          jss={{
            position: "absolute",
            top: 8,
            insetInlineEnd: 8,
          }}
        >
          <IconButton
            bare
            size="small"
            icon={copied ? "check" : "copy"}
            color={copied ? "primary" : "secondary"}
            aria-label={copied ? "Copied" : "Copy code"}
            onClick={handleCopy}
          />
        </BaseView>
      )}
    </BaseView>
  );
}

function InlineCode({ children }) {
  const inTable = React.useContext(TableContext);

  return (
    <span
      className={GeistMono.className}
      style={
        inTable
          ? {
              color: cssVar("--primary-text"),
              fontSize: "0.92em",
              whiteSpace: "nowrap",
            }
          : {
              color: cssVar("--primary-text"),
              backgroundColor: cssVar("--secondary-background"),
              borderRadius: cssVar("--border-radius-s"),
              fontSize: "0.92em",
              padding: "1px 4px",
              border: `1px solid ${cssVar("--divider")}`,
            }
      }
    >
      {children}
    </span>
  );
}

function MDXTable(props) {
  return (
    <TableContext.Provider value={true}>
      <CoreTable jss={{ marginBottom: cssVar("--spacing-xl") }} {...props} />
    </TableContext.Provider>
  );
}

const components: MDXComponents = {
  h1: (props) => (
    <H1 bold jss={{ marginBottom: cssVar("--spacing-xl") }} {...props} />
  ),
  h2: (props) => (
    <H2
      bold
      id={labelToID(props.children)}
      jss={{
        marginTop: cssVar("--spacing-xxxl"),
        marginBottom: cssVar("--spacing-l"),
      }}
      {...props}
    />
  ),
  h3: (props) => {
    return (
      <H3
        bold
        id={labelToID(props.children)}
        jss={{
          marginTop: cssVar("--spacing-xxl"),
          marginBottom: cssVar("--spacing-m"),
        }}
        {...props}
      />
    );
  },
  h4: (props) => {
    return (
      <H4
        bold
        id={labelToID(props.children)}
        jss={{
          marginTop: cssVar("--spacing-xl"),
          marginBottom: cssVar("--spacing-m"),
        }}
        {...props}
      />
    );
  },
  p: (props) => <P jss={{ marginBottom: cssVar("--spacing-xl") }} {...props} />,
  ul: (props) => (
    <BaseView tag="ul" jss={{ paddingInlineStart: 24 }} {...props} />
  ),
  ol: (props) => (
    <BaseView tag="ol" jss={{ paddingInlineStart: 24 }} {...props} />
  ),
  span: (props) => <Span {...props} />,
  li: (props) => (
    <Li jss={{ marginBottom: cssVar("--spacing-s") }} {...props} />
  ),
  a: (props) => {
    return (
      <BaseLink
        bare
        color="primary"
        jss={{
          display: "inline",
          padding: 0,
          textUnderlineOffset: "2px",
        }}
        href={props.href}
      >
        {props.children}
      </BaseLink>
    );
  },
  hr: () => (
    <BaseView
      jss={{
        marginBottom: cssVar("--spacing-xxl"),
        marginTop: cssVar("--spacing-xxl"),
      }}
    >
      <ListDivider />
    </BaseView>
  ),
  pre: CodeBlock,
  code: InlineCode,
  table: MDXTable,
};

export function labelToID(string: string): string {
  return string
    .replace(/[A-Z]/g, (m) => m.toLowerCase())
    .replace(/\s/g, "-")
    .replace(/\?/g, "");
}

export function DocsMDXProvider({ children }: PropsWithChildren) {
  return <MDXProvider components={components}>{children}</MDXProvider>;
}
