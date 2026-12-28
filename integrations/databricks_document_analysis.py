# Databricks notebook source
# COMMAND ----------
# MAGIC %md
# MAGIC # Construction Intelligence | Databricks extension
# MAGIC Import the synthetic retrieval corpus exported by the local application into an authorized workspace.
# MAGIC This notebook uses Spark for data preparation and governance-friendly tables. It does not call a model endpoint or build a Vector Search index.
# MAGIC Uploaded project files may contain confidential information; only use synthetic / approved data.

# COMMAND ----------
dbutils.widgets.text("corpus_path", "/Volumes/main/default/portfolio/retrieval_corpus.json")
dbutils.widgets.text("output_table", "")
path = dbutils.widgets.get("corpus_path")
output_table = dbutils.widgets.get("output_table")

# COMMAND ----------
from pyspark.sql import functions as F

data = spark.read.option("multiLine", "true").json(path)
chunks = (data.select(F.explode("corpus").alias("chunk"))
    .select("chunk.*")
    .filter(F.length(F.trim("text")) > 0)
    .withColumn("chunk_id", F.sha2(F.concat_ws("|", "file", F.col("page").cast("string"), "text"), 256))
    .dropDuplicates(["chunk_id"]))
display(chunks.select("file","page","chunk_id","text"))

# COMMAND ----------
quality = chunks.groupBy("file").agg(F.count("*").alias("chunk_count"), F.countDistinct("page").alias("pages_with_text"), F.sum(F.length("text")).alias("characters"))
display(quality)

# COMMAND ----------
# A lexical search baseline. Keep this benchmark when adding embeddings later.
dbutils.widgets.text("query", "Projektnummer")
query = dbutils.widgets.get("query").strip().lower()
if query:
    display(chunks.filter(F.instr(F.lower("text"), query) > 0).select("file", "page", "text").limit(20))

# COMMAND ----------
# Optional opt-in persistence. Enter an authorized catalog.schema.table name.
# The default is empty, which performs no writes.
if output_table:
    if not all(x.isidentifier() for x in output_table.split(".")) or len(output_table.split(".")) != 3:
        raise ValueError("Use catalog.schema.table")
    chunks.write.mode("errorifexists").saveAsTable(output_table)
