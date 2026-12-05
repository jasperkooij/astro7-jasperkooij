import type { APIRoute } from 'astro';
import { aiCatalogResponse } from '../../lib/ai-catalog';

export const prerender = false;

export const GET: APIRoute = () => aiCatalogResponse();
