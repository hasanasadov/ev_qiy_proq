import React from "react";
import { ChevronDown, Layers } from "lucide-react";
export const districts = {
  Blmngtn: "Bloomington Heights",
  Blueste: "Bluestem",
  BrDale: "Briardale",
  BrkSide: "Brookside",
  ClearCr: "Clear Creek",
  CollgCr: "College Creek",
  Crawfor: "Crawford",
  Edwards: "Edwards",
  Gilbert: "Gilbert",
  IDOTRR: "Iowa DOT and Rail Road",
  MeadowV: "Meadow Village",
  Mitchel: "Mitchell",
  NAmes: "North Ames",
  NPkVill: "Northpark Villa",
  NoRidge: "Northridge",
  NridgHt: "Northridge Heights",
  NWAmes: "Northwest Ames",
  OldTown: "Old Town",
  SWISU: "South & West of Iowa State University",
  Sawyer: "Sawyer",
  SawyerW: "Sawyer West",
  Somerst: "Somerset",
  StoneBr: "Stone Brook",
  Timber: "Timberland",
  Veenker: "Veenker",
};
export const number = (n) =>
  Math.round(n).toLocaleString("en-US").replaceAll(",", " ");
export const money = (n) => "$" + number(n);
export const decimal = (n, d = 4) => n.toFixed(d).replace(".", ",");
export function Select({ value, change, label, options, small = false }) {
  return (
    <span className={small ? "select compact" : "select"}>
      {small && <Layers />}
      <select
        value={value}
        onChange={(e) => change(e.target.value)}
        aria-label={label}
      >
        {(Array.isArray(options)
          ? options.map((i) => [i, i])
          : Object.entries(options)
        ).map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDown />
    </span>
  );
}
