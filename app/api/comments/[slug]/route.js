import {NextResponse} from 'next/server';
import {get, list} from '@vercel/blob';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request, {params}) {
  const slug = String(params.slug || '');
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) {
    return NextResponse.json({comments: []}, {status: 400});
  }

  try {
    const prefix = 'comments/approved/' + slug + '/';
    let cursor;
    const paths = [];
    do {
      const page = await list({prefix, limit: 1000, ...(cursor ? {cursor} : {})});
      paths.push(...page.blobs.map(blob => blob.pathname));
      cursor = page.cursor;
    } while (cursor);

    const comments = (await Promise.all(paths.map(async pathname => {
      const result = await get(pathname, {access: 'private'});
      if (!result || result.statusCode !== 200) return null;
      const record = JSON.parse(await new Response(result.stream).text());
      if (record.status !== 'approved') return null;
      return {
        name: String(record.name || 'Reader').slice(0, 90),
        message: String(record.message || '').slice(0, 3000),
        createdAt: record.createdAt || null,
      };
    }))).filter(Boolean).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return NextResponse.json({comments}, {
      headers: {'Cache-Control': 'no-store, max-age=0'},
    });
  } catch (error) {
    console.error('Approved comments read error', error);
    return NextResponse.json({comments: []}, {status: 200});
  }
}
