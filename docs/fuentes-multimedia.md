# Fuentes multimedia y datos para PC

AETHER guarda los resultados en `app/data/game-pc.json` y `app/data/game-trailers.json`. La aplicación usa estos archivos locales y pide las imágenes directamente al CDN. El reproductor se carga al seleccionar el tráiler.

Las portadas son las cabeceras promocionales de las fichas de Steam. Los banners y capturas proceden del catálogo de Steam o de los canales promocionales que figuran en la tabla. Los recursos pertenecen a sus titulares.

El comando `node scripts/actualizar-fichas-steam.mjs` consulta Steam de forma secuencial durante el desarrollo. Valida el título y App ID, aplica un intervalo entre solicitudes y detiene el lote si recibe HTTP 429. Conserva los datos anteriores cuando la ficha no responde. Revisa los cambios de metadatos antes de incorporarlos.

La consulta directa desde la terminal de trabajo no resolvió el dominio de Steam. La revisión se hizo en el navegador de investigación mediante el JSON de Steam, las fichas de tienda y las páginas promocionales. El verificador consumió los datos revisados mediante su opción `--evidence`. La apertura directa de varios recursos quedó sin confirmar en ese navegador.

Grand Theft Auto V corresponde a la edición Legacy para PC (271590). El App ID de The Witcher 3 (292030) corresponde a la ficha actual del juego base, que Steam presenta como Remastered. Para Metro Exodus se usa el [lanzamiento de PC documentado por Epic](https://store.epicgames.com/p/metro-exodus?lang=en-us) en lugar de la llegada posterior al catálogo general de Steam.

| Juego | App ID y ficha | Portada | Banner | Capturas | Tráiler y canal |
| --- | --- | --- | --- | --- | --- |
| Cyberpunk 2077 | [1091500](https://store.steampowered.com/app/1091500/) | Sí | [Sí](https://store.epicgames.com/en-US/p/cyberpunk-2077) | [4/5](https://store.epicgames.com/en-US/p/cyberpunk-2077) | [Cyberpunk 2077](https://www.youtube.com/watch?v=UnA7tepsc7s) |
| DARK SOULS™ III | [374320](https://store.steampowered.com/app/374320/) | Sí | Sí | 5/5 | [Bandai Namco Entertainment America](https://www.youtube.com/watch?v=_zDZYrIUgKE) |
| Days Gone | [1259420](https://store.steampowered.com/app/1259420/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=EVGfJkGpyok) |
| DOOM Eternal | [782330](https://store.steampowered.com/app/782330/) | Sí | Sí | 5/5 | [Bethesda Softworks](https://www.youtube.com/watch?v=_UuktemkCFI) |
| ELDEN RING | [1245620](https://store.steampowered.com/app/1245620/) | Sí | Sí | 5/5 | [Bandai Namco Entertainment](https://www.youtube.com/watch?v=UhD0_MM4fnU) |
| Ghost of Tsushima DIRECTOR'S CUT | [2215430](https://store.steampowered.com/app/2215430/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=BWktKH0eW5I) |
| God of War | [1593500](https://store.steampowered.com/app/1593500/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=HqQMh_tij0c) |
| God of War Ragnarök | [2322010](https://store.steampowered.com/app/2322010/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=nBwxyqq1ON4) |
| Grand Theft Auto V Legacy | [271590](https://store.steampowered.com/app/271590/) | Sí | Sí | 0/5 | [Rockstar Games](https://www.youtube.com/watch?v=QkkoHAzjnUs) |
| Hogwarts Legacy | [990080](https://store.steampowered.com/app/990080/) | Sí | Sí | 5/5 | [Hogwarts Legacy](https://www.youtube.com/watch?v=BtyBjOW8sGY) |
| Horizon Zero Dawn™ Remastered | [2561580](https://store.steampowered.com/app/2561580/) | Sí | [Sí](https://www.playstation.com/en-us/games/horizon-zero-dawn/horizon-zero-dawn-remastered-pc/) | [5/5](https://www.playstation.com/en-us/games/horizon-zero-dawn/horizon-zero-dawn-remastered-pc/) | [PlayStation](https://www.youtube.com/watch?v=rgDYyxOKBgg) |
| Metro Exodus | [412020](https://store.steampowered.com/app/412020/) | Sí | Sí | 5/5 | [metrovideogame](https://www.youtube.com/watch?v=hAuj2ExAMcw) |
| Red Dead Redemption 2 | [1174180](https://store.steampowered.com/app/1174180/) | Sí | Sí | 5/5 | [Rockstar Games](https://www.youtube.com/watch?v=SXvQ1nK4oxk) |
| Resident Evil 0 | [339340](https://store.steampowered.com/app/339340/) | Sí | Sí | 5/5 | [Official Capcom Europe](https://www.youtube.com/watch?v=R4HVh7AIjQI) |
| Resident Evil 2 | [883710](https://store.steampowered.com/app/883710/) | Sí | Sí | 5/5 | [Resident Evil](https://www.youtube.com/watch?v=CWl0hOeJvzA) |
| Resident Evil 3 | [952060](https://store.steampowered.com/app/952060/) | Sí | [Sí](https://news.xbox.com/en-us/2020/04/02/resident-evil-3-available-now-xbox/) | 0/5 | [Resident Evil](https://www.youtube.com/watch?v=32LSdT0dqxc) |
| Resident Evil 4 (2005) | [254700](https://store.steampowered.com/app/254700/) | Sí | Sí | 5/5 | [Capcom USA](https://www.youtube.com/watch?v=WqRVWVzhFJs) |
| Resident Evil 4 | [2050650](https://store.steampowered.com/app/2050650/) | Sí | Sí | 5/5 | [Capcom USA](https://www.youtube.com/watch?v=eR1jueJOXPo) |
| Resident Evil 5 | [21690](https://store.steampowered.com/app/21690/) | Sí | Pendiente | 0/5 | Pendiente |
| Resident Evil 6 | [221040](https://store.steampowered.com/app/221040/) | Sí | Sí | 5/5 | [Capcom USA](https://www.youtube.com/watch?v=sS_bGpe9qE8) |
| Resident Evil 7 Biohazard | [418370](https://store.steampowered.com/app/418370/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=WCszroaqUgc) |
| Resident Evil | [304240](https://store.steampowered.com/app/304240/) | Sí | Sí | 5/5 | Pendiente |
| Resident Evil Revelations | [222480](https://store.steampowered.com/app/222480/) | Sí | Sí | 5/5 | [Resident Evil](https://www.youtube.com/watch?v=lYw9_naxzfY) |
| Resident Evil Revelations 2 | [287290](https://store.steampowered.com/app/287290/) | Sí | Sí | 5/5 | [Resident Evil](https://www.youtube.com/watch?v=3IMxhH0o-LY) |
| Resident Evil Village | [1196590](https://store.steampowered.com/app/1196590/) | Sí | Sí | 5/5 | [Resident Evil](https://www.youtube.com/watch?v=QKocYiRHYlI) |
| Sekiro™: Shadows Die Twice - GOTY Edition | [814380](https://store.steampowered.com/app/814380/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=rXMX4YJ7Lks) |
| Marvel’s Spider-Man: Miles Morales | [1817190](https://store.steampowered.com/app/1817190/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=JBC0YH8Fkuk) |
| Marvel’s Spider-Man Remastered | [1817070](https://store.steampowered.com/app/1817070/) | Sí | Sí | 5/5 | [Marvel Entertainment](https://www.youtube.com/watch?v=mrT5q5xXb7Y) |
| The Last of Us™ Part I | [1888930](https://store.steampowered.com/app/1888930/) | Sí | Sí | 5/5 | [PlayStation](https://www.youtube.com/watch?v=CxVyuE2Nn_w) |
| The Witcher 3: Wild Hunt — Remastered | [292030](https://store.steampowered.com/app/292030/) | Sí | Sí | 0/5 | [The Witcher](https://www.youtube.com/watch?v=1-l29HlKkXU) |

## Recursos pendientes

- **Cyberpunk 2077** — 1 captura.
- **Grand Theft Auto V Legacy** — 5 capturas.
- **Resident Evil 3** — 5 capturas.
- **Resident Evil 5** — banner, 5 capturas, tráiler.
- **Resident Evil** — tráiler.
- **The Witcher 3: Wild Hunt — Remastered** — 5 capturas.

Las capturas de Horizon Zero Dawn Remastered usan las versiones de la galería de PlayStation enlazadas públicamente. Sus versiones de mayor resolución quedan pendientes. Los capítulos con vídeos de YouTube pueden verse en el sitio de origen cuando YouTube restringe el reproductor integrado.
