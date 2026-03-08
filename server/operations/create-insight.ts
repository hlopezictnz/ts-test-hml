import type { Insight } from "$models/insight.ts";
import type { HasDBClient } from "../shared.ts";
import * as insightsTable from "$tables/insights.ts";

type Input = HasDBClient & {
  brand: number;
  text: string;
};

export default (input: Input): Insight => {
  console.log("Creating insight");

  const createdAt = new Date().toISOString();

  insightsTable.insertRow(input.db, {
    brand: input.brand,
    createdAt,
    text: input.text,
  });

  const lastId = input.db.lastInsertRowId;

  const [row] = input.db
    .sql<insightsTable.Row>`SELECT * FROM insights WHERE id = ${lastId}`;

  const result: Insight = { ...row, createdAt: new Date(row.createdAt) };

  console.log("Created insight:", result);
  return result;
};
