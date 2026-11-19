import * as React from "react";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export const DropdownMenuButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, ...props }, ref) => {
  return (
    <Button
      ref={ref}
      variant="outline"
      size="icon"
      className="bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 active:scale-95 transition cursor-pointer"
      aria-label="Ouvrir le menu de navigation"
      {...props}>
      <Menu className="w-5 h-5" />
    </Button>
  );
});

DropdownMenuButton.displayName = "DropdownMenuButton";
export default DropdownMenuButton;
