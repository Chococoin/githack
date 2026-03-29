# GitHack - Grupo de Estudio: GitHub API

Grupo de estudio dedicado a explorar y aprender la API de GitHub en profundidad.

## Objetivo

Aprender a utilizar la API de GitHub (REST y GraphQL) para consultar y trabajar con datos de repositorios, usuarios, commits y mas.

## Temas del grupo de estudio

### Modulo 1: Fundamentos
- Autenticacion (tokens, OAuth, GitHub Apps)
- Rate limits y buenas practicas
- Diferencias entre REST API (v3) y GraphQL API (v4)

### Modulo 2: GraphQL API
- Introduccion a GraphQL: queries, mutations, fragments
- Explorer de GitHub GraphQL (https://docs.github.com/en/graphql/overview/explorer)
- Esquema y tipos disponibles
- Paginacion con cursores

### Modulo 3: Usuarios y Perfiles
- Consultar datos publicos de usuarios
- Organizaciones y equipos
- Contribuciones y actividad

### Modulo 4: Repositorios y Commits
- Listar repositorios y sus metadatos
- Historial de commits: autor, fecha, mensaje, diff
- Branches, tags y releases
- Estadisticas de contribucion

### Modulo 5: Issues, PRs y Proyectos
- Consultar y crear issues
- Pull requests: estado, reviews, checks
- GitHub Projects (boards)

### Modulo 6: Casos Practicos
- Construir dashboards de actividad
- Analisis de contribuciones en proyectos open source
- Automatizacion con GitHub Actions API
- Webhooks: reaccionar a eventos en tiempo real

## Requisitos

- Cuenta de GitHub
- Token de acceso personal (PAT) con los scopes necesarios
- Node.js o Python (los ejemplos se haran en ambos)

## Estructura del proyecto

```
githack/
  examples/       # Ejemplos de codigo por modulo
  docs/           # Notas y documentacion del grupo
  scripts/        # Scripts utiles
```

## Recursos

- [GitHub REST API docs](https://docs.github.com/en/rest)
- [GitHub GraphQL API docs](https://docs.github.com/en/graphql)
- [GraphQL Explorer](https://docs.github.com/en/graphql/overview/explorer)

## Licencia

MIT
