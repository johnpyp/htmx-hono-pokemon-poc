import { Hono } from 'hono'
import { Layout } from './layout'

interface Pokemon {
  id: number
  name: string
}

// In-memory state
let pokemonList: Pokemon[] = []
const favorites = new Set<number>()

// Fetch all 151 Kanto Pokemon on startup
async function loadPokemon() {
  if (pokemonList.length > 0) return
  const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151')
  const data = (await res.json()) as { results: { name: string }[] }
  pokemonList = data.results.map((p, i) => ({ id: i + 1, name: p.name }))
}

function spriteUrl(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
}

function PokemonCard({ id, name, isFavorite }: { id: number; name: string; isFavorite: boolean }) {
  return (
    <div class="bg-white rounded-lg shadow p-3 flex flex-col items-center gap-1 hover:shadow-md transition-shadow">
      <img src={spriteUrl(id)} alt={name} class="w-20 h-20 image-rendering-pixelated" loading="lazy" />
      <span class="text-sm font-medium capitalize">{name}</span>
      <span class="text-xs text-gray-400">#{String(id).padStart(3, '0')}</span>
      <button
        hx-post={`/pokemon/${id}/favorite`}
        hx-target="#pokemon-grid"
        hx-swap="innerHTML"
        class={`text-2xl cursor-pointer leading-none ${isFavorite ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`}
      >
        ★
      </button>
    </div>
  )
}

function PokemonGrid() {
  const favList = pokemonList.filter((p) => favorites.has(p.id))
  const restList = pokemonList.filter((p) => !favorites.has(p.id))

  return (
    <>
      {favList.length > 0 && (
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-4">Favorites</h2>
          <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {favList.map((p) => (
              <PokemonCard id={p.id} name={p.name} isFavorite={true} />
            ))}
          </div>
        </div>
      )}
      <div>
        {favList.length > 0 && <h2 class="text-2xl font-bold mb-4">All Pokemon</h2>}
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {restList.map((p) => (
            <PokemonCard id={p.id} name={p.name} isFavorite={false} />
          ))}
        </div>
      </div>
    </>
  )
}

const app = new Hono()

app.get('/', async (c) => {
  await loadPokemon()
  return c.html(
    <Layout title="Pokemon">
      <div class="max-w-6xl mx-auto py-8 px-4">
        <h1 class="text-4xl font-bold text-center mb-8">Kanto Pokemon</h1>
        <div id="pokemon-grid">
          <PokemonGrid />
        </div>
      </div>
    </Layout>
  )
})

app.post('/pokemon/:id/favorite', async (c) => {
  await loadPokemon()
  const id = Number(c.req.param('id'))
  if (favorites.has(id)) {
    favorites.delete(id)
  } else {
    favorites.add(id)
  }
  return c.html(<PokemonGrid />)
})

export default app
