"use client";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Client, Prospect, Run } from "@/lib/types";
import { Loader2, CheckCircle2, XCircle, AlertCircle, Clock, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProspectStatusBadge({ status }: { status: Prospect["status"] }) {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="text-muted-foreground border-muted"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    case "queued":
      return <Badge variant="outline" className="text-yellow-500 border-yellow-500/20 bg-yellow-500/10"><AlertCircle className="w-3 h-3 mr-1" /> Queued</Badge>;
    case "generating":
      return <Badge variant="outline" className="text-blue-500 border-blue-500/20 bg-blue-500/10"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Generating</Badge>;
    case "ready":
      return <Badge variant="outline" className="text-green-500 border-green-500/20 bg-green-500/10"><CheckCircle2 className="w-3 h-3 mr-1" /> Ready</Badge>;
    case "sent":
      return <Badge variant="outline" className="text-purple-500 border-purple-500/20 bg-purple-500/10"><Send className="w-3 h-3 mr-1" /> Sent</Badge>;
    case "failed":
      return <Badge variant="outline" className="text-red-500 border-red-500/20 bg-red-500/10"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function RunStatusBadge({ status }: { status: Run["status"] }) {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="text-muted-foreground border-muted"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    case "running":
      return <Badge variant="outline" className="text-blue-500 border-blue-500/20 bg-blue-500/10"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Running</Badge>;
    case "success":
      return <Badge variant="outline" className="text-green-500 border-green-500/20 bg-green-500/10"><CheckCircle2 className="w-3 h-3 mr-1" /> Success</Badge>;
    case "failed":
      return <Badge variant="outline" className="text-red-500 border-red-500/20 bg-red-500/10"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function ClientAvatar({ client, className }: { client: Pick<Client, "name" | "brand_color">, className?: string }) {
  const color = client.brand_color || "var(--primary)";
  return (
    <Avatar className={cn("border-2 border-background", className)}>
      <AvatarFallback
        style={{ backgroundColor: color, color: "#fff" }}
        className="font-bold shadow-inner"
      >
        {client.name.substring(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}

export function ProspectAvatar({ prospect, className }: { prospect: Pick<Prospect, "company_name" | "logo_url" | "brand_color">, className?: string }) {
  const color = prospect.brand_color || "var(--primary)";
  return (
    <Avatar className={cn("border-2 border-background", className)}>
      <AvatarImage src={prospect.logo_url || undefined} alt={prospect.company_name} />
      <AvatarFallback
        style={{ backgroundColor: color, color: "#fff" }}
        className="font-bold shadow-inner"
      >
        {prospect.company_name.substring(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
