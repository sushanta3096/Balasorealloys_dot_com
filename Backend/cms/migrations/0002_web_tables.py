from django.db import migrations, models
import django.db.models.deletion


# NEW TABLES (web_*) used by the Django site.
class Migration(migrations.Migration):

    dependencies = [
        ("cms", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name='CategoryAlias',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('slug', models.CharField(max_length=200, unique=True)),
                ('category', models.ForeignKey(db_constraint=False, on_delete=django.db.models.deletion.DO_NOTHING, related_name='aliases', to='cms.category')),
            ],
            options={
                'verbose_name_plural': 'section aliases',
                'db_table': 'web_category_alias',
            },
        ),
        migrations.CreateModel(
            name='DividendStatement',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=300)),
                ('file', models.FileField(upload_to='shareholding_pattern/')),
                ('priority', models.IntegerField(default=0)),
                ('enabled', models.BooleanField(default=True)),
            ],
            options={
                'db_table': 'web_dividend_statement',
                'ordering': ['-priority', '-id'],
            },
        ),
    ]
