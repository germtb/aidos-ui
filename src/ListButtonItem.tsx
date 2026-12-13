import React from "react";
import { BaseButton } from "./BaseButton";
import { ListActionItem, type ListActionBaseProps } from "./listActionItem";

export interface ListButtonItemProps extends ListActionBaseProps {
  onClick: () => void;
}

export const ListButtonItem = React.forwardRef(function ListButtonItem(
  { onClick, ...props }: ListButtonItemProps,
  ref?: React.Ref<HTMLButtonElement>,
) {
  return (
    <ListActionItem
      {...props}
      renderPrimary={(primaryProps, content) => (
        <BaseButton {...primaryProps} ref={ref} onClick={onClick}>
          {content}
        </BaseButton>
      )}
    />
  );
});
