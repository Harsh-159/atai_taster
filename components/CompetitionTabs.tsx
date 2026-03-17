'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CompetitionCard } from "./CompetitionCard"

interface CompetitionTabsProps {
    scores: Record<string, number | null>
    onScoreUpdated: () => void
}

export function CompetitionTabs({ scores, onScoreUpdated }: CompetitionTabsProps) {
    return (
        <div className="w-full rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <Tabs defaultValue="titanic" className="w-full">
                <div className="border-b border-border/50 bg-muted/30 px-6 pt-5 pb-4">
                    <h2 className="text-xl font-bold mb-3">Select a Dataset</h2>
                    <TabsList className="grid w-full grid-cols-3 h-auto p-1 bg-muted/50 rounded-lg">
                        <TabsTrigger value="titanic" className="py-2.5 text-sm sm:text-base data-[selected]:bg-blue-500/15 data-[selected]:text-blue-500 transition-all duration-300 font-medium">
                            🚢 Titanic
                        </TabsTrigger>
                        <TabsTrigger value="mushroom" className="py-2.5 text-sm sm:text-base data-[selected]:bg-green-500/15 data-[selected]:text-green-500 transition-all duration-300 font-medium">
                            🍄 Mushroom
                        </TabsTrigger>
                        <TabsTrigger value="heart" className="py-2.5 text-sm sm:text-base data-[selected]:bg-red-500/15 data-[selected]:text-red-500 transition-all duration-300 font-medium">
                            ❤️ Heart Disease
                        </TabsTrigger>
                    </TabsList>
                </div>

                <div className="p-6">
                    <TabsContent value="titanic" className="mt-0">
                        <CompetitionCard
                            id="titanic"
                            title="Titanic Survival"
                            color="blue"
                            description="Predict which passengers survived the Titanic shipwreck. The dataset combines numeric, categorical, and missing-value challenges — a perfect first classification problem."
                            meta={{
                                target: "Survived — 0 = did not survive, 1 = survived",
                                features: ["Pclass", "Sex", "Age", "SibSp", "Parch", "Fare", "Cabin", "Embarked"],
                                size: "891 training rows · 418 test rows · 11 columns",
                                funFact: "74% of women survived vs only 19% of men. First-class passengers were 3× more likely to survive than third-class."
                            }}
                            bestScore={scores['titanic']}
                            onScoreUpdated={onScoreUpdated}
                        />
                    </TabsContent>

                    <TabsContent value="mushroom" className="mt-0">
                        <CompetitionCard
                            id="mushroom"
                            title="Mushroom Edibility"
                            color="green"
                            description="Classify mushrooms as edible or poisonous based on physical traits. All 22 features are categorical, making it great for learning decision trees and feature importance."
                            meta={{
                                target: "Class — e = edible, p = poisonous",
                                features: ["cap-shape", "cap-color", "odor", "gill-size", "gill-color", "stalk-shape", "ring-type", "spore-print-color", "habitat"],
                                size: "8,124 rows · 23 columns · no missing values",
                                funFact: "A single sniff tells almost everything — the 'odor' feature alone predicts edibility with ~88% accuracy."
                            }}
                            bestScore={scores['mushroom']}
                            onScoreUpdated={onScoreUpdated}
                        />
                    </TabsContent>

                    <TabsContent value="heart" className="mt-0">
                        <CompetitionCard
                            id="heart"
                            title="Heart Disease"
                            color="red"
                            description="Predict whether a patient has heart disease using clinical measurements. A realistic medical dataset with mixed feature types and real-world class balance challenges."
                            meta={{
                                target: "Target — 0 = no disease, 1 = disease present",
                                features: ["age", "sex", "cp (chest pain type)", "trestbps", "chol", "thalach (max HR)", "oldpeak", "ca (vessels)", "thal"],
                                size: "303 rows · 14 columns · small dataset",
                                funFact: "This dataset has been cited in over 1,000 research papers and is one of the most studied medical ML benchmarks ever."
                            }}
                            bestScore={scores['heart']}
                            onScoreUpdated={onScoreUpdated}
                        />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}
