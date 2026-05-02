import { useState, useMemo } from "react";
import Layout from "@/components/Layout";
import { crimeData } from "@/data/crimeData";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search } from "lucide-react";

export default function DataExplorer() {
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("2023");
  const [sortBy, setSortBy] = useState<string>("violentCrime");

  const filtered = useMemo(() => {
    let data = crimeData.filter(r => r.year === parseInt(year));
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(r => r.city.toLowerCase().includes(q) || r.state.toLowerCase().includes(q));
    }
    return [...data].sort((a: any, b: any) => b[sortBy] - a[sortBy]);
  }, [search, year, sortBy]);

  return (
    <Layout>
      <div className="mb-6 animate-slide-up">
        <h1 className="text-3xl font-bold gradient-text">Data Explorer</h1>
        <p className="text-muted-foreground mt-1">Browse and filter crime data across {crimeData.length} records</p>
      </div>

      <div className="glass-card p-4 mb-6 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search city or state..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-secondary border-border" />
        </div>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-32 bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[2018, 2019, 2020, 2021, 2022, 2023].map(y => (
              <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40 bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="violentCrime">Violent Crime</SelectItem>
            <SelectItem value="murder">Murder</SelectItem>
            <SelectItem value="robbery">Robbery</SelectItem>
            <SelectItem value="burglary">Burglary</SelectItem>
            <SelectItem value="theft">Theft</SelectItem>
            <SelectItem value="population">Population</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead>City</TableHead>
                <TableHead>State</TableHead>
                <TableHead className="text-right">Population</TableHead>
                <TableHead className="text-right">Violent</TableHead>
                <TableHead className="text-right">Murder</TableHead>
                <TableHead className="text-right">Robbery</TableHead>
                <TableHead className="text-right">Assault</TableHead>
                <TableHead className="text-right">Burglary</TableHead>
                <TableHead className="text-right">Theft</TableHead>
                <TableHead className="text-right">Vehicle Theft</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(r => (
                <TableRow key={r.id} className="border-border/30 hover:bg-secondary/50">
                  <TableCell className="font-medium">{r.city}</TableCell>
                  <TableCell className="text-muted-foreground">{r.state}</TableCell>
                  <TableCell className="text-right">{r.population.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-destructive font-medium">{r.violentCrime.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{r.murder}</TableCell>
                  <TableCell className="text-right">{r.robbery}</TableCell>
                  <TableCell className="text-right">{r.assault}</TableCell>
                  <TableCell className="text-right">{r.burglary}</TableCell>
                  <TableCell className="text-right">{r.theft.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{r.vehicleTheft}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="p-4 border-t border-border/30 text-sm text-muted-foreground">
          Showing {filtered.length} records
        </div>
      </div>
    </Layout>
  );
}
