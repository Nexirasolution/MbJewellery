export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import slugify from 'slugify';
import { requireAdmin } from '@/lib/apiAuth';

async function listCategories(includeInactive) {
  await dbConnect();
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });

  const byParent = {};
  for (const c of categories) {
    const key = c.parent ? String(c.parent) : 'root';
    if (!byParent[key]) byParent[key] = [];
    byParent[key].push(c);
  }

  const topLevel = (byParent.root || []).map((c) => ({
    ...c.toObject(),
    subcategories: byParent[String(c._id)] || [],
  }));

  return NextResponse.json({ categories, topLevel });
}

// Admin-only listing: also returns inactive categories
const listForAdmin = requireAdmin(async () => listCategories(true));

// GET /api/categories
//   categories: flat, sorted list of categories (active only by default)
//   topLevel:   main categories, each with a `subcategories` array
//   includeInactive=true is admin only
export async function GET(req, context) {
  const includeInactive = new URL(req.url).searchParams.get('includeInactive') === 'true';
  return includeInactive ? listForAdmin(req, context) : listCategories(false);
}

export const POST = requireAdmin(async (req) => {
  await dbConnect();
  const body = await req.json();
  if (!body.name) return NextResponse.json({ error: 'Category name is required' }, { status: 400 });

  const slug = slugify(body.slug || body.name, { lower: true });
  const exists = await Category.findOne({ slug });
  if (exists) return NextResponse.json({ error: 'A category with this slug already exists' }, { status: 409 });

  // `parent` is a category id, or null for a main category
  const category = await Category.create({ ...body, slug, parent: body.parent || null });

  revalidatePath('/'); // show the new category on the home page right away

  return NextResponse.json({ category }, { status: 201 });
});