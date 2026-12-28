/** Address of a file in public/, wherever the site is hosted ("/" or "/Picassos/"). */
export const asset = (path: string) => import.meta.env.BASE_URL + path;
