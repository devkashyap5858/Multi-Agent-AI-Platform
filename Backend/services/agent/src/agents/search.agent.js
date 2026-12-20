import { searchTool } from "../config/tavily.js";

export async function searchAgent(state) {
  try {
    // SEARCH TOOL => INVOKE
    const res = await searchTool.invoke({
      query: state.prompt,
    });

    // UPDATE STATE
    return {
      ...state,
      searchResult: res,
      images: res.images,
    };
  } catch (error) {
    return {
      ...state,
      searchResult: [],
      images: [],
    };
  }
}
