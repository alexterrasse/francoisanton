-- Supprimer les politiques existantes
DROP POLICY IF EXISTS "Users can view their own feedback" ON feedback;
DROP POLICY IF EXISTS "Users can insert their own feedback" ON feedback;
DROP POLICY IF EXISTS "Users can update their own feedback" ON feedback;

-- Créer une politique qui permet l'insertion anonyme
CREATE POLICY "Allow anonymous feedback" ON feedback
FOR INSERT WITH CHECK (true);

-- Créer une politique pour que les utilisateurs voient leurs propres feedbacks
CREATE POLICY "Users can view their own feedback" ON feedback
FOR SELECT USING (auth.uid()::text = user_id OR user_id = 'anonymous');
