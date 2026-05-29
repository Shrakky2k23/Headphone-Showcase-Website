import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createPreorder, sendContact } from "@/lib/forms.functions";

type Tier = "Essentials" | "Signature" | "Studio Pro";

export function PreorderDialog({
  open,
  onOpenChange,
  tier,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  tier: Tier;
}) {
  const fn = useServerFn(createPreorder);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const res = await fn({
      data: {
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
        tier,
      },
    }).catch(() => ({ ok: false, error: "Network error" }));
    setLoading(false);
    if (res.ok) {
      toast.success(`Pre-order received — AEON ${tier}`);
      onOpenChange(false);
    } else {
      toast.error(res.error || "Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Reserve AEON {tier}</DialogTitle>
          <DialogDescription>We'll email you the moment your unit is ready to ship.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="po-name">Name</Label>
            <Input id="po-name" name="name" required maxLength={100} placeholder="Jane Doe" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="po-email">Email</Label>
            <Input id="po-email" name="email" type="email" required maxLength={255} placeholder="you@example.com" />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-gradient-primary hover:opacity-90 glow text-primary-foreground">
            {loading ? "Reserving..." : `Reserve ${tier} →`}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ContactDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const fn = useServerFn(sendContact);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const res = await fn({
      data: {
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
        message: String(fd.get("message") || ""),
      },
    }).catch(() => ({ ok: false, error: "Network error" }));
    setLoading(false);
    if (res.ok) {
      toast.success("Message sent — we'll be in touch shortly");
      onOpenChange(false);
    } else {
      toast.error(res.error || "Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Get in touch</DialogTitle>
          <DialogDescription>Support, press, or partnership — we read every message.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="c-name">Name</Label>
            <Input id="c-name" name="name" required maxLength={100} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-email">Email</Label>
            <Input id="c-email" name="email" type="email" required maxLength={255} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-msg">Message</Label>
            <Textarea id="c-msg" name="message" required maxLength={2000} rows={5} />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-gradient-primary hover:opacity-90 glow text-primary-foreground">
            {loading ? "Sending..." : "Send message"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
