export interface SEOAnalysis {
  score: number;
  maxScore: number;
  percentage: number;
  checks: SEOCheck[];
  recommendations: string[];
}

export interface SEOCheck {
  name: string;
  passed: boolean;
  score: number;
  maxScore: number;
  message: string;
}

export interface ArticleContent {
  title: string;
  meta_title?: string;
  meta_description?: string;
  content: string;
  content_html?: string;
  slug: string;
  category?: string;
  image_url?: string;
  meta_keywords?: string;
}

/**
 * Comprehensive SEO Scoring System
 * Analyzes article content and returns a score out of 100
 */
export function calculateSEOScore(article: ArticleContent): SEOAnalysis {
  const checks: SEOCheck[] = [];
  const recommendations: string[] = [];

  // 1. Title Length (10 points)
  const titleCheck = checkTitleLength(article.title);
  checks.push(titleCheck);
  if (!titleCheck.passed) recommendations.push(titleCheck.message);

  // 2. Meta Title (10 points)
  const metaTitleCheck = checkMetaTitle(article.meta_title, article.title);
  checks.push(metaTitleCheck);
  if (!metaTitleCheck.passed) recommendations.push(metaTitleCheck.message);

  // 3. Meta Description (15 points)
  const metaDescCheck = checkMetaDescription(article.meta_description);
  checks.push(metaDescCheck);
  if (!metaDescCheck.passed) recommendations.push(metaDescCheck.message);

  // 4. Content Length (15 points)
  const contentLengthCheck = checkContentLength(article.content);
  checks.push(contentLengthCheck);
  if (!contentLengthCheck.passed) recommendations.push(contentLengthCheck.message);

  // 5. Heading Structure (10 points)
  const headingCheck = checkHeadingStructure(article.content_html || article.content);
  checks.push(headingCheck);
  if (!headingCheck.passed) recommendations.push(headingCheck.message);

  // 6. Keyword in Title (10 points)
  const keywordTitleCheck = checkKeywordInTitle(article.title, article.meta_keywords);
  checks.push(keywordTitleCheck);
  if (!keywordTitleCheck.passed) recommendations.push(keywordTitleCheck.message);

  // 7. Keyword Density (10 points)
  const keywordDensityCheck = checkKeywordDensity(article.content, article.meta_keywords);
  checks.push(keywordDensityCheck);
  if (!keywordDensityCheck.passed) recommendations.push(keywordDensityCheck.message);

  // 8. Image Optimization (10 points)
  const imageCheck = checkImageOptimization(article.image_url, article.content_html || article.content);
  checks.push(imageCheck);
  if (!imageCheck.passed) recommendations.push(imageCheck.message);

  // 9. URL Structure (5 points)
  const urlCheck = checkURLStructure(article.slug);
  checks.push(urlCheck);
  if (!urlCheck.passed) recommendations.push(urlCheck.message);

  // 10. Internal Linking (5 points)
  const linkCheck = checkInternalLinks(article.content_html || article.content);
  checks.push(linkCheck);
  if (!linkCheck.passed) recommendations.push(linkCheck.message);

  // 11. Reading Time (5 points)
  const readingTimeCheck = checkReadingTime(article.content);
  checks.push(readingTimeCheck);
  if (!readingTimeCheck.passed) recommendations.push(readingTimeCheck.message);

  // 12. Category Assignment (5 points)
  const categoryCheck = checkCategory(article.category);
  checks.push(categoryCheck);
  if (!categoryCheck.passed) recommendations.push(categoryCheck.message);

  const totalScore = checks.reduce((sum, check) => sum + check.score, 0);
  const maxScore = checks.reduce((sum, check) => sum + check.maxScore, 0);
  const percentage = Math.round((totalScore / maxScore) * 100);

  return {
    score: totalScore,
    maxScore,
    percentage,
    checks,
    recommendations
  };
}

// Individual Check Functions

function checkTitleLength(title: string): SEOCheck {
  const length = title.length;
  const ideal = length >= 50 && length <= 60;
  const acceptable = length >= 40 && length <= 70;

  return {
    name: 'Title Length',
    passed: ideal || acceptable,
    score: ideal ? 10 : acceptable ? 7 : 0,
    maxScore: 10,
    message: ideal
      ? `✓ Perfect title length (${length} characters)`
      : acceptable
      ? `⚠ Title length is acceptable but not ideal (${length} characters). Aim for 50-60 characters.`
      : length < 40
      ? `✗ Title is too short (${length} characters). Aim for 50-60 characters for better SEO.`
      : `✗ Title is too long (${length} characters). Keep it under 60 characters to avoid truncation.`
  };
}

function checkMetaTitle(metaTitle: string | undefined, defaultTitle: string): SEOCheck {
  const title = metaTitle || defaultTitle;
  const length = title.length;
  const ideal = length >= 50 && length <= 60;

  return {
    name: 'Meta Title',
    passed: !!metaTitle && ideal,
    score: !metaTitle ? 5 : ideal ? 10 : 7,
    maxScore: 10,
    message: !metaTitle
      ? '⚠ Custom meta title not set. Using article title as fallback.'
      : ideal
      ? `✓ Meta title is optimized (${length} characters)`
      : `⚠ Meta title should be 50-60 characters (currently ${length})`
  };
}

function checkMetaDescription(metaDescription: string | undefined): SEOCheck {
  if (!metaDescription) {
    return {
      name: 'Meta Description',
      passed: false,
      score: 0,
      maxScore: 15,
      message: '✗ Meta description is missing. Add a compelling 150-160 character description.'
    };
  }

  const length = metaDescription.length;
  const ideal = length >= 150 && length <= 160;
  const acceptable = length >= 120 && length <= 165;

  return {
    name: 'Meta Description',
    passed: ideal || acceptable,
    score: ideal ? 15 : acceptable ? 10 : 5,
    maxScore: 15,
    message: ideal
      ? `✓ Perfect meta description length (${length} characters)`
      : acceptable
      ? `⚠ Meta description is acceptable (${length} characters). Aim for 150-160 for best results.`
      : length < 120
      ? `✗ Meta description is too short (${length} characters). Aim for 150-160 characters.`
      : `✗ Meta description is too long (${length} characters). Keep it under 160 characters.`
  };
}

function checkContentLength(content: string): SEOCheck {
  const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
  const ideal = wordCount >= 600;
  const acceptable = wordCount >= 300;

  return {
    name: 'Content Length',
    passed: ideal || acceptable,
    score: ideal ? 15 : acceptable ? 10 : wordCount >= 200 ? 5 : 0,
    maxScore: 15,
    message: ideal
      ? `✓ Excellent content depth (${wordCount} words)`
      : acceptable
      ? `⚠ Content length is acceptable (${wordCount} words). Aim for 600+ words for better rankings.`
      : `✗ Content is too short (${wordCount} words). Minimum 300 words recommended, 600+ is ideal.`
  };
}

function checkHeadingStructure(content: string): SEOCheck {
  const h1Count = (content.match(/<h1/gi) || []).length;
  const h2Count = (content.match(/<h2/gi) || []).length;
  const h3Count = (content.match(/<h3/gi) || []).length;

  const hasProperStructure = h1Count <= 1 && h2Count >= 2;

  return {
    name: 'Heading Structure',
    passed: hasProperStructure,
    score: hasProperStructure ? 10 : h2Count >= 1 ? 5 : 0,
    maxScore: 10,
    message: hasProperStructure
      ? `✓ Good heading structure (${h2Count} H2 tags, ${h3Count} H3 tags)`
      : h2Count === 0
      ? '✗ No H2 headings found. Add subheadings to improve readability and SEO.'
      : h1Count > 1
      ? `✗ Multiple H1 tags found (${h1Count}). Use only one H1 per page.`
      : `⚠ Add more H2 subheadings for better content structure (found ${h2Count})`
  };
}

function checkKeywordInTitle(title: string, keywords: string | undefined): SEOCheck {
  if (!keywords) {
    return {
      name: 'Focus Keyword in Title',
      passed: false,
      score: 5,
      maxScore: 10,
      message: '⚠ No focus keyword set. Define a focus keyword for better optimization.'
    };
  }

  const primaryKeyword = keywords.split(',')[0].trim().toLowerCase();
  const titleLower = title.toLowerCase();
  const hasKeyword = titleLower.includes(primaryKeyword);

  return {
    name: 'Focus Keyword in Title',
    passed: hasKeyword,
    score: hasKeyword ? 10 : 0,
    maxScore: 10,
    message: hasKeyword
      ? `✓ Focus keyword "${primaryKeyword}" found in title`
      : `✗ Focus keyword "${primaryKeyword}" not found in title. Include it for better SEO.`
  };
}

function checkKeywordDensity(content: string, keywords: string | undefined): SEOCheck {
  if (!keywords) {
    return {
      name: 'Keyword Density',
      passed: false,
      score: 5,
      maxScore: 10,
      message: '⚠ Cannot check keyword density without focus keyword.'
    };
  }

  const primaryKeyword = keywords.split(',')[0].trim().toLowerCase();
  const contentLower = content.toLowerCase();
  const words = content.split(/\s+/).filter(w => w.length > 0);
  const keywordOccurrences = (contentLower.match(new RegExp(primaryKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
  const density = (keywordOccurrences / words.length) * 100;

  const ideal = density >= 0.5 && density <= 2.5;
  const acceptable = density >= 0.3 && density <= 3.0;

  return {
    name: 'Keyword Density',
    passed: ideal || acceptable,
    score: ideal ? 10 : acceptable ? 7 : 3,
    maxScore: 10,
    message: ideal
      ? `✓ Good keyword density (${density.toFixed(2)}%)`
      : acceptable
      ? `⚠ Keyword density is acceptable (${density.toFixed(2)}%). Aim for 0.5-2.5%.`
      : density < 0.3
      ? `✗ Keyword density too low (${density.toFixed(2)}%). Use keyword more naturally.`
      : `✗ Keyword density too high (${density.toFixed(2)}%). Avoid keyword stuffing.`
  };
}

function checkImageOptimization(featuredImage: string | undefined, content: string): SEOCheck {
  const hasFeaturedImage = !!featuredImage;
  const imagesInContent = (content.match(/<img/gi) || []).length;
  const imagesWithAlt = (content.match(/<img[^>]+alt=['"]/gi) || []).length;

  const allImagesHaveAlt = imagesInContent > 0 && imagesInContent === imagesWithAlt;

  return {
    name: 'Image Optimization',
    passed: hasFeaturedImage && (imagesInContent === 0 || allImagesHaveAlt),
    score: !hasFeaturedImage ? 0 : allImagesHaveAlt ? 10 : imagesWithAlt > 0 ? 5 : 3,
    maxScore: 10,
    message: !hasFeaturedImage
      ? '✗ No featured image set. Add a featured image for better engagement.'
      : imagesInContent === 0
      ? '✓ Featured image set'
      : allImagesHaveAlt
      ? `✓ All images have alt text (${imagesInContent} images)`
      : `⚠ ${imagesInContent - imagesWithAlt} of ${imagesInContent} images missing alt text`
  };
}

function checkURLStructure(slug: string): SEOCheck {
  const isShort = slug.length <= 60;
  const hasNoSpecialChars = /^[a-z0-9-]+$/.test(slug);
  const noMultipleDashes = !slug.includes('--');

  const isOptimized = isShort && hasNoSpecialChars && noMultipleDashes;

  return {
    name: 'URL Structure',
    passed: isOptimized,
    score: isOptimized ? 5 : hasNoSpecialChars ? 3 : 0,
    maxScore: 5,
    message: isOptimized
      ? '✓ URL is SEO-friendly'
      : !isShort
      ? '⚠ URL is too long. Keep it under 60 characters.'
      : !hasNoSpecialChars
      ? '✗ URL contains special characters. Use only lowercase letters, numbers, and hyphens.'
      : '⚠ URL has consecutive hyphens. Use single hyphens only.'
  };
}

function checkInternalLinks(content: string): SEOCheck {
  const internalLinks = (content.match(/<a[^>]+href=["']\//gi) || []).length;
  const hasLinks = internalLinks >= 2;

  return {
    name: 'Internal Linking',
    passed: hasLinks,
    score: internalLinks >= 3 ? 5 : internalLinks >= 2 ? 4 : internalLinks >= 1 ? 2 : 0,
    maxScore: 5,
    message: hasLinks
      ? `✓ Good internal linking (${internalLinks} links)`
      : internalLinks === 1
      ? '⚠ Add more internal links to related content (found 1, aim for 2-3)'
      : '✗ No internal links found. Link to 2-3 related articles.'
  };
}

function checkReadingTime(content: string): SEOCheck {
  const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
  const readingTime = Math.ceil(wordCount / 200); // 200 words per minute
  const isGood = readingTime >= 3 && readingTime <= 10;

  return {
    name: 'Reading Time',
    passed: isGood,
    score: isGood ? 5 : readingTime >= 2 ? 3 : 0,
    maxScore: 5,
    message: isGood
      ? `✓ Good reading time (${readingTime} minutes)`
      : readingTime < 3
      ? `⚠ Content is short (${readingTime} min read). Aim for 3-10 minutes.`
      : `⚠ Content is lengthy (${readingTime} min read). Consider breaking into series.`
  };
}

function checkCategory(category: string | undefined): SEOCheck {
  return {
    name: 'Category Assignment',
    passed: !!category,
    score: category ? 5 : 0,
    maxScore: 5,
    message: category
      ? '✓ Article is categorized'
      : '✗ Assign a category to improve content organization'
  };
}

/**
 * Get SEO score color class based on percentage
 */
export function getSEOScoreColor(percentage: number): string {
  if (percentage >= 90) return 'text-green-500';
  if (percentage >= 70) return 'text-yellow-500';
  if (percentage >= 50) return 'text-orange-500';
  return 'text-red-500';
}

/**
 * Get SEO score rating
 */
export function getSEOScoreRating(percentage: number): string {
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 70) return 'Good';
  if (percentage >= 50) return 'Fair';
  return 'Needs Improvement';
}
