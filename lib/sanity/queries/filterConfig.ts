import { defineQuery } from "next-sanity";

export const FILTER_CONFIG_QUERY = defineQuery(`
  *[_type == "filterConfig" && _id == "filterConfig"][0] {
    materials[] { value, label },
    colors[] { value, label }
  }
`);
