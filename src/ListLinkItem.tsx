import React from "react";
import { BaseLink } from "./BaseLink";
import { ListActionItem, type ListActionBaseProps } from "./listActionItem";

export interface ListLinkItemProps extends ListActionBaseProps {
  onClick?: () => void;
  href: string;
  target?: string;
}

export const ListLinkItem = React.forwardRef(function ListLinkItem(
  { onClick, href, target, ...props }: ListLinkItemProps,
  ref?: React.Ref<HTMLAnchorElement>,
) {
  return (
    <ListActionItem
      {...props}
      renderPrimary={(primaryProps, content) => (
        <BaseLink
          {...primaryProps}
          ref={ref}
          href={href}
          target={target}
          aria-current={props.selected ? "page" : undefined}
          onClick={onClick}
        >
          {content}
        </BaseLink>
      )}
    />
  );
});
