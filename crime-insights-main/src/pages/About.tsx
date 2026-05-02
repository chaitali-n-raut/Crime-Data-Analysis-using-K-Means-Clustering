import Layout from "@/components/Layout";
import { Search, BarChart3, TrendingUp, Database, Brain, Shield, SlidersHorizontal } from "lucide-react";

const features = [
  { icon: Database, title: "Sample Dataset", desc: "40 major US cities with 6 years of synthetic crime data modeled after Kaggle datasets." },
  { icon: Brain, title: "K-Means Clustering", desc: "Unsupervised ML algorithm groups cities into risk clusters based on crime rate patterns." },
  { icon: TrendingUp, title: "Linear Regression", desc: "Trend-based forecasting predicts future crime rates for each city through 2026." },
  { icon: BarChart3, title: "Interactive Charts", desc: "Scatter plots, radar charts, bar graphs, and line charts for comprehensive data visualization." },
  { icon: SlidersHorizontal, title: "Adjustable Parameters", desc: "Change K value, filter by year, and explore different clustering configurations." },
  { icon: Shield, title: "Risk Classification", desc: "Cities classified into Low, Moderate, High, and Critical risk levels." },
];

export default function About() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-10 text-center animate-slide-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 glow-primary">
            <Search className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold gradient-text mb-3">Detective 2.0</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Using K-Means Clustering Algorithm to analyze and predict crime patterns across major US cities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {features.map((f, i) => (
            <div key={i} className="glass-card p-5 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="glass-card p-8 mb-8">
          <h2 className="text-xl font-bold mb-4">How K-Means Clustering Works</h2>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>K-Means is an unsupervised machine learning algorithm that partitions data into K distinct clusters based on feature similarity.</p>
            <ol className="list-decimal list-inside space-y-2 pl-2">
              <li><strong className="text-foreground">Initialization:</strong> K centroids are selected using K-Means++ for better initial placement.</li>
              <li><strong className="text-foreground">Assignment:</strong> Each city is assigned to the nearest centroid based on Euclidean distance across normalized crime features.</li>
              <li><strong className="text-foreground">Update:</strong> Centroids are recalculated as the mean of all assigned points.</li>
              <li><strong className="text-foreground">Convergence:</strong> Steps 2-3 repeat until assignments stabilize (max 50 iterations).</li>
            </ol>
            <p className="pt-2">Features used: Violent Crime Rate, Burglary Rate, Theft Rate, Murder Rate, and Robbery Rate — all normalized per 100,000 population.</p>
          </div>
        </div>

        <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-4">Dataset Information</h2>
          <div className="text-sm text-muted-foreground space-y-2">
            <p>This project uses a synthetic dataset modeled after real Kaggle crime datasets. It includes:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>40 major US cities</li>
              <li>6 years of data (2018–2023)</li>
              <li>240 total records</li>
              <li>Crime categories: Violent Crime, Murder, Robbery, Assault, Burglary, Theft, Vehicle Theft</li>
            </ul>
            <p className="pt-2 text-xs italic">Note: Data is synthetically generated for demonstration purposes and does not represent actual crime statistics.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
