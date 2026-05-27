import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Copy, Share2, AlertCircle } from "lucide-react";

const MAX_HEADLINE_WORDS = 8;

function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

export default function SocialMediaMarketing() {
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [hashtags, setHashtags] = useState("");

  const wordCount = countWords(headline);
  const isOverLimit = wordCount > MAX_HEADLINE_WORDS;
  const isHeadlineEmpty = headline.trim() === "";

  const handleHeadlineChange = (value: string) => {
    setHeadline(value);
  };

  const composedPost = [
    headline.trim(),
    "",
    body.trim(),
    hashtags.trim() ? "\n" + hashtags.trim() : "",
  ]
    .join("\n")
    .trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(composedPost).then(() => {
      toast.success("Post copied to clipboard");
    });
  };

  const handleReset = () => {
    setHeadline("");
    setBody("");
    setHashtags("");
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Share2 className="h-7 w-7" />
            Social Media Marketing
          </h1>
          <p className="text-muted-foreground mt-1">
            Create scroll-stopping posts for your auction lots
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Composer */}
          <Card>
            <CardHeader>
              <CardTitle>Compose Post</CardTitle>
              <CardDescription>
                Write a punchy headline and supporting details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Headline */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="headline">
                    Headline <span className="text-destructive">*</span>
                  </Label>
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      isOverLimit
                        ? "text-destructive"
                        : wordCount >= MAX_HEADLINE_WORDS
                        ? "text-amber-500"
                        : "text-muted-foreground"
                    }`}
                  >
                    {wordCount} / {MAX_HEADLINE_WORDS} words
                  </span>
                </div>
                <Input
                  id="headline"
                  value={headline}
                  onChange={(e) => handleHeadlineChange(e.target.value)}
                  placeholder="Premium Hereford Heifers — Auction Thursday!"
                  className={isOverLimit ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {isOverLimit && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Headline must be {MAX_HEADLINE_WORDS} words or fewer to stop the scroll
                  </p>
                )}
              </div>

              {/* Body */}
              <div className="space-y-2">
                <Label htmlFor="body">Post Body</Label>
                <Textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={`📍 Irish Mart, Roscommon\n📅 Thursday 10am\n\n🐄 12 Hereford heifers, avg 380kg\nAll TB tested, fully documented\n\nContact us to register as a buyer`}
                  rows={6}
                  className="resize-none"
                />
              </div>

              {/* Hashtags */}
              <div className="space-y-2">
                <Label htmlFor="hashtags">Hashtags</Label>
                <Input
                  id="hashtags"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  placeholder="#IrishMart #LivestockAuction #IrishFarming"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  onClick={handleCopy}
                  disabled={isHeadlineEmpty || isOverLimit}
                  className="flex-1"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Post
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>How your post will appear</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border bg-card p-4 min-h-[240px] space-y-3">
                {/* Headline preview */}
                <div>
                  {headline.trim() ? (
                    <p
                      className={`text-lg font-bold leading-snug ${
                        isOverLimit ? "text-destructive" : ""
                      }`}
                    >
                      {headline}
                      {isOverLimit && (
                        <Badge variant="destructive" className="ml-2 text-xs align-middle">
                          Too long
                        </Badge>
                      )}
                    </p>
                  ) : (
                    <p className="text-lg font-bold text-muted-foreground/50 italic">
                      Your headline…
                    </p>
                  )}
                </div>

                {body.trim() && (
                  <>
                    <Separator />
                    <p className="text-sm whitespace-pre-wrap text-foreground/90">{body}</p>
                  </>
                )}

                {hashtags.trim() && (
                  <p className="text-sm text-blue-500 font-medium">{hashtags}</p>
                )}
              </div>

              {/* Word count summary */}
              <div className="mt-4 flex items-center gap-2">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${
                    isHeadlineEmpty
                      ? "bg-muted"
                      : isOverLimit
                      ? "bg-destructive"
                      : "bg-green-500"
                  }`}
                />
                <span className="text-xs text-muted-foreground">
                  {isHeadlineEmpty
                    ? "Enter a headline to get started"
                    : isOverLimit
                    ? `Shorten your headline by ${wordCount - MAX_HEADLINE_WORDS} word${wordCount - MAX_HEADLINE_WORDS === 1 ? "" : "s"}`
                    : `Headline is within the ${MAX_HEADLINE_WORDS}-word limit`}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tips */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Headline Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">→</span>
                Lead with the animal type and standout trait
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">→</span>
                Include urgency: day, time, or "today"
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">→</span>
                Numbers stop scrollers — use weight or lot size
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">→</span>
                8 words max — any more and they scroll past
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
