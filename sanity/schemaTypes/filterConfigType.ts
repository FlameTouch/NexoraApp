import { defineArrayMember, defineField, defineType } from "sanity";
import { FilterIcon } from "@sanity/icons";

export const filterConfigType = defineType({
  name: "filterConfig",
  title: "Filter Configuration",
  type: "document",
  icon: FilterIcon,
  fields: [
    defineField({
      name: "materials",
      title: "Materials",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "value", title: "Value (ID)", type: "string" }),
            defineField({ name: "label", title: "Label", type: "string" }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        }),
      ],
    }),
    defineField({
      name: "colors",
      title: "Colors",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "value", title: "Value (ID)", type: "string" }),
            defineField({ name: "label", title: "Label", type: "string" }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: "Filter Configuration" };
    },
  },
});
