"use client";

import { ReactNode, CSSProperties } from "react";

interface Props {
  title?: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  hoverable?: boolean;
}

export default function Card({ title, children, className = "", style, hoverable = false }: Props) {
  return (
    <div className={`${hoverable ? "card" : "card-static"} ${className}`} style={style}>
      {title && <h3 className="section-title" style={{ marginBottom: "var(--space-3)" }}>{title}</h3>}
      {children}
    </div>
  );
}
