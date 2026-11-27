export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { dbConnect } from '@/lib/mongodb';
import HomeContent from '@/models/HomeContent';
import { requireAdmin } from '@/lib/apiAuth';
import { DEFAULT_HOME_CONTENT, LIMITS } from '@/lib/homeDefaults';

// GET /api/home-content  -> saved content, or the defaults if nothing is saved yet
export async function GET() {
  try {
    await dbConnect();
    const doc = await HomeContent.findOne({ key: 'global' }).lean();
    if (!doc) return NextResponse.json({ content: DEFAULT_HOME_CONTENT, isDefault: true });
    return NextResponse.json({
      content: {
        collections: doc.collections || [],
        priceTags: doc.priceTags || [],
        occasions: doc.occasions || [],
      },
      isDefault: false,
    });
  } catch (err) {
    console.error('GET /api/home-content error:', err);
    return NextResponse.json({ error: 'Failed to load home content' }, { status: 500 });
  }
}

// Only same-site paths or http(s) links are allowed (blocks javascript: etc.)
function cleanHref(value) {
  const href = String(value || '').trim();
  if (!href) return '/products';
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  if (/^https?:\/\//i.test(href)) return href;
  return null;
}

export const PUT = requireAdmin(async (req) => {
  try {
    await dbConnect();
    const body = await req.json();

    const collections = [];
    for (const c of (body.collections || []).slice(0, LIMITS.collections)) {
      const name = String(c.name || '').trim();
      if (!name) continue;
      const href = cleanHref(c.href);
      if (href === null) {
        return NextResponse.json(
          { error: `Link for "${name}" must start with / or http(s)://` },
          { status: 400 }
        );
      }
      collections.push({
        name: name.slice(0, 60),
        line: String(c.line || '').trim().slice(0, 100),
        href,
        image: String(c.image || '').trim(),
        isActive: c.isActive !== false,
      });
    }

    const priceTags = [];
    for (const t of (body.priceTags || []).slice(0, LIMITS.priceTags)) {
      const price = Math.round(Number(t.price));
      if (!Number.isFinite(price) || price < 1) continue;
      priceTags.push({
        label: String(t.label || '').trim().slice(0, 30) || (t.mode === 'from' ? 'From' : 'Under'),
        mode: t.mode === 'from' ? 'from' : 'under',
        price,
        isActive: t.isActive !== false,
      });
    }

    const occasions = [
      ...new Set(
        (body.occasions || [])
          .map((o) => String(o || '').trim().slice(0, 30))
          .filter(Boolean)
      ),
    ].slice(0, LIMITS.occasions);

    const doc = await HomeContent.findOneAndUpdate(
      { key: 'global' },
      { key: 'global', collections, priceTags, occasions },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    revalidatePath('/'); // home page shows the change immediately
    return NextResponse.json({
      content: { collections: doc.collections, priceTags: doc.priceTags, occasions: doc.occasions },
    });
  } catch (err) {
    console.error('PUT /api/home-content error:', err);
    return NextResponse.json({ error: err.message || 'Failed to save home content' }, { status: 500 });
  }
});