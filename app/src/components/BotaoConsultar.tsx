"use client";

import { SearchMd } from "@untitledui/icons";
import type { ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";

export default function BotaoConsultar(): ReactElement {
  return (
    <Button type="submit" size="md" iconLeading={SearchMd}>
      Consultar
    </Button>
  );
}
