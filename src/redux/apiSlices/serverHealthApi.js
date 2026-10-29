import { api } from "../api/baseApi";

export const serverHealthApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getServerHealth: builder.query({
      query: () => ({
        url: "/server-health",
        method: "GET",
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: ["ServerHealth"],
      keepUnusedDataFor: 15,
    }),
  }),
  overrideExisting: true,
});

export const { useGetServerHealthQuery } = serverHealthApi;
