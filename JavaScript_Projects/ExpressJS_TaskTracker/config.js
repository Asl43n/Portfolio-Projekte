// The settings that change between your laptop and a server.
// Read each one from process.env, keeping these values as defaults.
export const config = {
    port: Number(process.env.PORT ?? 3000),
    pageSize: Number(process.env.PAGE_SIZE ?? 10),
};