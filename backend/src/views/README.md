# Views (capa de presentación)

Este backend es una **API REST**: no genera HTML, por lo que no existen archivos de
plantillas (`.ejs`, `.pug`, etc.). En este tipo de arquitectura, la "Vista" del
patrón MVC es la **respuesta JSON** que arma cada Controller (`res.json(...)`),
la cual es consumida y renderizada por el frontend en React (carpeta `frontend/`,
reestructurada también a MVC: `views/` = pages y components).

Esta carpeta se conserva vacía intencionalmente para reflejar la estructura MVC
completa (`models/`, `views/`, `controllers/`) sin inventar código que no existía
en el proyecto original.
