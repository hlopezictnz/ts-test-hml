import { expect } from "jsr:@std/expect";
import { beforeAll, describe, it } from "jsr:@std/testing/bdd";
import type { Insight } from "$models/insight.ts";
import { withDB } from "../testing.ts";
import createInsight from "./create-insight.ts";

describe("creating an insight in the database", () => {
  describe("creating a new insight", () => {
    withDB((fixture) => {
      let result: Insight;

      beforeAll(() => {
        result = createInsight({ ...fixture, brand: 1, text: "Test insight" });
      });

      it("returns the created insight", () => {
        expect(result).toBeDefined();
        expect(result.brand).toEqual(1);
        expect(result.text).toEqual("Test insight");
      });

      it("assigns an id", () => {
        expect(result.id).toBeGreaterThan(0);
      });

      it("sets createdAt", () => {
        expect(result.createdAt).toBeInstanceOf(Date);
      });

      it("persists the insight in the database", () => {
        const rows = fixture.insights.selectAll();
        expect(rows.length).toEqual(1);
        expect(rows[0].text).toEqual("Test insight");
      });
    });
  });
});
