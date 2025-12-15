import { supabase } from './supabase';

export const saveCorrection = async (data) => {
    const { error } = await supabase
        .from('corrections')
        .insert([
            {
                creator_name: data.creatorName,
                role: data.role,
                purpose: data.purpose,
                product_url: data.productUrl,
                article_url: data.articleUrl,
                target_image_url: data.targetImageUrl,  // 添削対象の画像URL
                original_material_url: data.originalMaterialUrl,  // Before/After比較用
                parent_id: data.parentId || null,  // バージョン管理用
                result: data.result,
            },
        ]);

    if (error) {
        console.error('Error saving correction:', error);
        throw error;
    }
};

export const fetchCorrections = async (role = null) => {
    let query = supabase
        .from('corrections')
        .select('*')
        .order('created_at', { ascending: false });

    if (role) {
        query = query.eq('role', role);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching corrections:', JSON.stringify(error, null, 2));
        throw error;
    }

    return data;
};

export const fetchCorrectionById = async (id) => {
    const { data, error } = await supabase
        .from('corrections')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching correction by id:', JSON.stringify(error, null, 2));
        throw error;
    }

    return data;
};

export const deleteCorrection = async (id) => {
    const { error } = await supabase
        .from('corrections')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting correction:', JSON.stringify(error, null, 2));
        throw error;
    }
};

export const deleteCorrectionsBatch = async (ids) => {
    const { error } = await supabase
        .from('corrections')
        .delete()
        .in('id', ids);

    if (error) {
        console.error('Error deleting corrections:', JSON.stringify(error, null, 2));
        throw error;
    }
};

export const fetchVersionHistory = async (id) => {
    // Step 1: Find the root by traversing up the parent chain
    let currentId = id;
    let rootId = id;
    const visited = new Set();

    // Traverse up to find root (prevent infinite loops with visited set)
    while (currentId && !visited.has(currentId)) {
        visited.add(currentId);
        const { data, error } = await supabase
            .from('corrections')
            .select('parent_id')
            .eq('id', currentId)
            .single();

        if (error) {
            console.error('Error fetching parent:', JSON.stringify(error, null, 2));
            break;
        }

        if (data?.parent_id) {
            rootId = data.parent_id;
            currentId = data.parent_id;
        } else {
            rootId = currentId;
            break;
        }
    }

    // Step 2: Recursively fetch all descendants from root using BFS
    const allVersions = [];
    const queue = [rootId];
    const processedIds = new Set();

    while (queue.length > 0) {
        const currentId = queue.shift();
        if (processedIds.has(currentId)) continue;
        processedIds.add(currentId);

        // Fetch current record
        const { data: current, error: currentError } = await supabase
            .from('corrections')
            .select('*')
            .eq('id', currentId)
            .single();

        if (currentError) {
            console.error('Error fetching version:', JSON.stringify(currentError, null, 2));
            continue;
        }

        if (current) {
            allVersions.push(current);

            // Find all children of this version
            const { data: children, error: childrenError } = await supabase
                .from('corrections')
                .select('id')
                .eq('parent_id', currentId);

            if (!childrenError && children) {
                queue.push(...children.map(c => c.id));
            }
        }
    }

    // Sort by creation time
    allVersions.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return allVersions;
};


// ===== Correction Notes Functions =====

export const saveNote = async (data) => {
    const { error } = await supabase
        .from('correction_notes')
        .insert([
            {
                correction_id: data.correctionId,
                note_text: data.noteText,
                category: data.category,
                author_name: data.authorName,
            },
        ]);

    if (error) {
        console.error('Error saving note:', error);
        throw error;
    }
};

export const fetchNotesByCorrection = async (correctionId) => {
    const { data, error } = await supabase
        .from('correction_notes')
        .select('*')
        .eq('correction_id', correctionId)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error fetching notes:', JSON.stringify(error, null, 2));
        throw error;
    }

    return data;
};

export const deleteNote = async (id) => {
    const { error } = await supabase
        .from('correction_notes')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting note:', JSON.stringify(error, null, 2));
        throw error;
    }
};

export const fetchAllNotes = async () => {
    const { data, error } = await supabase
        .from('correction_notes')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching all notes:', JSON.stringify(error, null, 2));
        throw error;
    }

    return data;
};
