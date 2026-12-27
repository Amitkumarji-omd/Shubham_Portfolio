UPDATE site_settings
SET about_intro = regexp_replace(
  about_intro,
  'B\.?\s*Com(\s+Graduate)?',
  'Educator',
  'gi'
)
WHERE about_intro ~* 'B\.?\s*Com';

UPDATE education_settings
SET
  qualification_title = CASE
    WHEN qualification_title ILIKE '%Bachelor of Commerce%' OR qualification_title ~* 'B\.?\s*Com'
      THEN 'Educator'
    ELSE qualification_title
  END,
  qualification_description = CASE
    WHEN qualification_description ILIKE '%Bachelor of Commerce%'
      OR qualification_description ~* 'B\.?\s*Com'
      THEN 'Shubham Pratap Verma is an educator with a passion for teaching, learning, and helping students grow.'
    ELSE qualification_description
  END
WHERE qualification_title ILIKE '%Bachelor of Commerce%'
   OR qualification_title ~* 'B\.?\s*Com'
   OR qualification_description ILIKE '%Bachelor of Commerce%'
   OR qualification_description ~* 'B\.?\s*Com';
